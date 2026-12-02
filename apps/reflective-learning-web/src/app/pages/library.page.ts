import { ChangeDetectionStrategy, Component, computed, inject, type OnInit } from '@angular/core';
import { Router } from '@angular/router';
import type {
  MagicTopicCardAction,
  MagicTopicCardItem,
  MagicTopicLibraryStat,
  MenuItem,
} from '@mono-magic/atomic-design-interfaces';
import { TopicLibraryController } from '@mono-magic/features-ts-reflective-learning';
import { DEFAULT_LIBRARY_USER_MENU, MagicTopicLibraryTemplateComponent } from '@mono-magic/ng-mat';
import { AuthService } from '../core/auth.service';
import { REFLECTIVE_SERVICE, stateSignal } from '../core/reflective.providers';

const ACTIONS: readonly MagicTopicCardAction[] = [
  { id: 'read', label: 'Read', icon: 'menu_book', enabledStatuses: ['ready', 'needs-review'] },
  {
    id: 'curate',
    label: 'Curate',
    icon: 'fact_check',
    roles: ['teacher', 'admin'],
    enabledStatuses: ['ready', 'needs-review'],
  },
];

/** Topic catalog: students read and quiz, teachers also curate and add topics. */
@Component({
  selector: 'rl-library-page',
  imports: [MagicTopicLibraryTemplateComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <magic-topic-library-template
      testId="library"
      brandTitle="Reflective Learning"
      heading="Topic library"
      subheading="Pick a topic to read; each chapter ends with a quiz."
      [userName]="auth.userName()"
      [userMenuItems]="userMenu"
      [role]="auth.role()"
      [stats]="stats()"
      [primaryActionLabel]="auth.canCurate() ? 'Add topic' : undefined"
      [catalog]="{
        topics: cards(),
        actions: actions,
        loading: state().loading,
        searchable: true,
        showStatusFilter: true,
        emptyMessage: state().error ?? 'No topics yet.',
      }"
      (userMenuSelect)="onUserMenu($event)"
      (primaryAction)="router.navigate(['/topics/new'])"
      (actionClicked)="onAction($event.topic, $event.action)"
    />
  `,
})
export class LibraryPage implements OnInit {
  protected readonly auth = inject(AuthService);
  protected readonly router = inject(Router);
  private readonly library = new TopicLibraryController(inject(REFLECTIVE_SERVICE));

  protected readonly actions = ACTIONS;
  protected readonly userMenu: readonly MenuItem[] = DEFAULT_LIBRARY_USER_MENU;
  protected readonly state = stateSignal(this.library);
  /** Students study topics still awaiting keyword review, so they see them as ready. */
  protected readonly cards = computed<MagicTopicCardItem[]>(() =>
    this.auth.canCurate()
      ? [...this.state().cards]
      : this.state().cards.map((card) => (card.status === 'needs-review' ? { ...card, status: 'ready' } : card)),
  );
  protected readonly stats = computed<MagicTopicLibraryStat[]>(() => {
    const cards = this.cards();
    return [
      { id: 'topics', label: 'Topics', value: cards.length },
      {
        id: 'ready',
        label: 'Ready to study',
        value: cards.filter((c) => c.status === 'ready' || c.status === 'needs-review').length,
      },
      {
        id: 'paragraphs',
        label: 'Paragraphs',
        value: cards.reduce((sum, c) => sum + c.paragraphCount, 0),
      },
    ];
  });

  ngOnInit(): void {
    void this.library.load({ limit: 100 });
  }

  protected async onUserMenu(item: MenuItem): Promise<void> {
    if (item.id === 'sign-out') {
      await this.auth.signOut();
      await this.router.navigate(['/login']);
    }
  }

  protected onAction(topic: MagicTopicCardItem, action: MagicTopicCardAction): void {
    const route = action.id === 'curate' ? 'curate' : 'read';
    void this.router.navigate(['/topics', topic.id, route], { queryParams: { title: topic.title } });
  }
}
