import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  model,
  output,
  signal,
} from '@angular/core';
import { NgControl } from '@angular/forms';
import type { FormValueControl } from '@angular/forms/signals';
import type {
  AtomicSize,
  ButtonVariant,
  ColorIntent,
  SearchBarMoleculeProps,
} from '@mono-magic/atomic-design-interfaces';
import { MagicButtonComponent } from '../../atoms/button/button.component';
import { MagicTextInputComponent } from '../../atoms/text-input/text-input.component';
import type { SignalProps } from '../../core/signal-props';
import {
  bindMagicValueAccessor,
  type MagicCvaTarget,
} from '../../forms/magic-cva';
import { MagicFormFieldComponent } from '../form-field/form-field.component';

/**
 * A search form composed from `magic-form-field`, `magic-text-input` and
 * `magic-button`. Submitting (Enter or the button) emits `searched`.
 *
 * Supports Signal Forms (`FormValueControl`) and Reactive / Template-driven
 * Forms (`NgControl` CVA bridge via `MagicValueAccessor`).
 */
@Component({
  selector: 'magic-search-bar',
  imports: [MagicFormFieldComponent, MagicTextInputComponent, MagicButtonComponent],
  templateUrl: './search-bar.component.html',
  styleUrl: './search-bar.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[attr.id]': 'null' },
})
export class MagicSearchBarComponent
  implements
    SignalProps<SearchBarMoleculeProps>,
    FormValueControl<string>,
    MagicCvaTarget<string>
{
  private readonly ngControl = inject(NgControl, {
    self: true,
    optional: true,
  });

  /** Id of the underlying `<form>` (the host id is removed). */
  readonly id = input<string>();
  /** Rendered as `data-testid` on the form (`-input` / `-submit` on children). */
  readonly testId = input<string>();
  /** Accessible name of the search landmark. Falls back to `label`. */
  readonly ariaLabel = input<string>();
  /** Current query. Two-way bindable. */
  readonly query = model<string>('');
  /** Form-bound search query (`FormValueControl` / CVA), kept in sync with `query`. */
  readonly value = model<string>('');
  /** Input placeholder. */
  readonly placeholder = input('Search...');
  /** Floating label of the field. */
  readonly label = input('Search');
  /** Text of the submit button. */
  readonly submitLabel = input('Search');
  /** Visual emphasis of the submit button. */
  readonly buttonVariant = input<ButtonVariant>('filled');
  /** Color role of the submit button. */
  readonly buttonColor = input<ColorIntent>('primary');
  /** Size applied to the field and button. */
  readonly size = input<AtomicSize>('md');
  /** Disables the input and the button. */
  readonly disabled = input(false);
  /** Shows the button's loading state and blocks submission. */
  readonly loading = input(false);
  /** Native form field name (`FormValueControl`). */
  readonly name = input<string>('');
  /** Signal Forms invalid state. */
  readonly invalid = input(false);
  /** Signal Forms touched state. */
  readonly touched = input(false);
  /** Signal Forms dirty state. */
  readonly dirty = input(false);

  /** Emits the current query on submit. */
  readonly searched = output<string>();
  /** Emits when the search input loses focus (`FormValueControl.touch`). */
  readonly touch = output<void>();

  /** @internal */
  readonly formDisabled = signal(false);

  /** Effective disabled state combining `disabled` input and form disabled state. */
  readonly isDisabled = computed(() => this.disabled() || this.formDisabled());

  constructor() {
    bindMagicValueAccessor(this, this.ngControl);
    let prevQuery = this.query() ?? '';
    let prevValue = this.value() ?? '';
    effect(() => {
      const nextQuery = this.query() ?? '';
      if (nextQuery !== prevQuery) {
        prevQuery = nextQuery;
        if ((this.value() ?? '') !== nextQuery) {
          prevValue = nextQuery;
          this.value.set(nextQuery);
        }
      }
    });
    effect(() => {
      const nextValue = this.value() ?? '';
      if (nextValue !== prevValue) {
        prevValue = nextValue;
        if ((this.query() ?? '') !== nextValue) {
          prevQuery = nextValue;
          this.query.set(nextValue);
        }
      }
    });
  }

  protected onQueryInput(next: string): void {
    this.query.set(next);
    this.value.set(next);
  }

  protected onInputTouch(): void {
    this.touch.emit();
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    if (!this.isDisabled() && !this.loading()) {
      this.searched.emit(this.query());
    }
  }
}
