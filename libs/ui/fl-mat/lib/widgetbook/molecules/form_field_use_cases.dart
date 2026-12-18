/// Widgetbook 3.25 use cases for [MagicFormField].
library;

import 'package:fl_mat/fl_mat.dart';
import 'package:flutter/material.dart';
import 'package:widgetbook/widgetbook.dart';

import '../widgetbook_helpers.dart';

/// Builds the [WidgetbookComponent] catalog entry for [MagicFormField].
WidgetbookComponent buildMagicFormFieldComponent() {
  return WidgetbookComponent(
    name: 'MagicFormField',
    isInitiallyExpanded: false,
    useCases: <WidgetbookUseCase>[
      WidgetbookUseCase(
        name: 'Interactive Playground',
        builder: (context) {
          final label = context.knobs.string(
            label: 'Label',
            initialValue: 'Full Name',
          );
          final hint = context.knobs.string(
            label: 'Hint',
            initialValue: 'Enter your legal name',
          );
          final errorText = context.knobs.string(
            label: 'Error Text',
            initialValue: '',
          );
          final appearance = formFieldAppearanceKnob(context);
          final size = atomicSizeKnob(context);
          final requiredField = context.knobs.boolean(
            label: 'Required',
            initialValue: true,
          );
          final hideRequiredMarker = context.knobs.boolean(
            label: 'Hide Required Marker',
            initialValue: false,
          );
          final disabled = context.knobs.boolean(
            label: 'Disabled',
            initialValue: false,
          );

          return Center(
            child: SizedBox(
              width: 340,
              child: MagicFormField(
                label: label,
                hint: hint,
                errorText: errorText.isEmpty ? null : errorText,
                appearance: appearance,
                size: size,
                requiredField: requiredField,
                hideRequiredMarker: hideRequiredMarker,
                disabled: disabled,
                child: MagicTextInput(
                  placeholder: 'Ada Lovelace',
                  size: size,
                  disabled: disabled,
                ),
              ),
            ),
          );
        },
      ),
      WidgetbookUseCase(
        name: 'Filled with Prefix & Error',
        builder: (context) {
          final appearance = formFieldAppearanceKnob(
            context,
            initialValue: FormFieldAppearance.filled,
          );
          final size = atomicSizeKnob(context);
          final disabled = context.knobs.boolean(
            label: 'Disabled',
            initialValue: false,
          );

          return Center(
            child: SizedBox(
              width: 340,
              child: MagicFormField(
                label: 'Work Email',
                errorText: 'Please enter a valid company domain.',
                appearance: appearance,
                size: size,
                disabled: disabled,
                prefix: const Icon(Icons.email_outlined),
                child: MagicTextInput(
                  type: TextInputTypeKind.email,
                  value: 'ada@personal.org',
                  size: size,
                  disabled: disabled,
                ),
              ),
            ),
          );
        },
      ),
      WidgetbookUseCase(
        name: 'Sizes & Color Intents',
        builder: (_) => const Center(
          child: SizedBox(
            width: 340,
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: <Widget>[
                MagicFormField(
                  label: 'SM Field',
                  size: AtomicSize.sm,
                  child: MagicTextInput(placeholder: 'Small'),
                ),
                SizedBox(height: 12),
                MagicFormField(
                  label: 'LG Filled Field',
                  size: AtomicSize.lg,
                  appearance: FormFieldAppearance.filled,
                  child: MagicTextInput(placeholder: 'Large'),
                ),
              ],
            ),
          ),
        ),
      ),
      WidgetbookUseCase(
        name: 'Disabled & Loading States',
        builder: (_) => const Center(
          child: SizedBox(
            width: 340,
            child: MagicFormField(
              label: 'Organization ID',
              hint: 'Managed by workspace admin',
              disabled: true,
              child: MagicTextInput(value: 'org_01J9X7', disabled: true),
            ),
          ),
        ),
      ),
      WidgetbookUseCase(
        name: 'Error & Edge Cases',
        builder: (_) => const Center(
          child: SizedBox(
            width: 340,
            child: MagicFormField(
              label: 'Workspace Endpoint URL',
              requiredField: true,
              errorText:
                  'Endpoint must use HTTPS and resolve to a verified domain.',
              child: MagicTextInput(
                invalid: true,
                value: 'http://invalid-local-endpoint.internal:9999',
              ),
            ),
          ),
        ),
      ),
      WidgetbookUseCase(
        name: 'Custom Slots & Icons',
        builder: (_) => const Center(
          child: SizedBox(
            width: 340,
            child: MagicFormField(
              label: 'Budget',
              appearance: FormFieldAppearance.filled,
              prefix: Text('\$'),
              suffix: Text('USD'),
              child: MagicTextInput(
                type: TextInputTypeKind.number,
                placeholder: '1200',
              ),
            ),
          ),
        ),
      ),
      WidgetbookUseCase(
        name: 'Dark Theme Preview',
        builder: (_) => Center(
          child: darkThemePreview(
            const SizedBox(
              width: 340,
              child: Column(
                mainAxisSize: MainAxisSize.min,
                children: <Widget>[
                  MagicFormField(
                    label: 'Outlined Dark',
                    hint: 'Adaptive MD3 dark tokens',
                    child: MagicTextInput(placeholder: 'dark@example.com'),
                  ),
                  SizedBox(height: 12),
                  MagicFormField(
                    label: 'Filled Dark Error',
                    appearance: FormFieldAppearance.filled,
                    errorText: 'Required field',
                    child: MagicTextInput(invalid: true),
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    ],
  );
}
