/// Showcase 3.25 use cases for [MagicTextInput].
library;

import 'package:fl_mat/fl_mat.dart';
import 'package:flutter/material.dart';

import '../../models.dart';

import '../../helpers.dart';

/// Builds the [ShowcaseEntry] catalog entry for [MagicTextInput].
ShowcaseEntry buildTextInputComponent() {
  return ShowcaseEntry(
    name: 'MagicTextInput',
    isInitiallyExpanded: false,
    useCases: <ShowcaseExample>[
      ShowcaseExample(
        name: 'Interactive Playground',
        builder: (context) {
          final type = TextInputTypeKind.email;
          final placeholder = 'ada@lovelace.dev';
          final value = '';
          final size = atomicSizeKnob(context);
          final requiredField = showcaseInitialBool(true);
          final readOnly = showcaseInitialBool(false);
          final disabled = showcaseInitialBool(false);

          return Center(
            child: SizedBox(
              width: 340,
              child: MagicFormField(
                label: 'Input (${type.name})',
                hint: 'Wrapped in MagicFormField per atomic design contract',
                appearance: FormFieldAppearance.outlined,
                size: size,
                requiredField: requiredField,
                disabled: disabled,
                child: MagicTextInput(
                  type: type,
                  placeholder: placeholder,
                  value: value.isEmpty ? null : value,
                  size: size,
                  requiredField: requiredField,
                  readOnly: readOnly,
                  disabled: disabled,
                  onChanged: (_) {},
                ),
              ),
            ),
          );
        },
      ),
      ShowcaseExample(
        name: 'Bare Standalone & Input Types Gallery',
        builder: (context) {
          final size = atomicSizeKnob(context);
          final readOnly = showcaseInitialBool(false);
          final disabled = showcaseInitialBool(false);

          return Center(
            child: SingleChildScrollView(
              padding: const EdgeInsets.all(24),
              child: SizedBox(
                width: 340,
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: <Widget>[
                    const Text('Bare Standalone Controls'),
                    const SizedBox(height: 8),
                    MagicTextInput(
                      type: TextInputTypeKind.text,
                      placeholder: 'Standalone text control',
                      size: size,
                      readOnly: readOnly,
                      disabled: disabled,
                    ),
                    const SizedBox(height: 12),
                    MagicTextInput(
                      type: TextInputTypeKind.search,
                      placeholder: 'Standalone search control',
                      size: AtomicSize.sm,
                      readOnly: readOnly,
                      disabled: disabled,
                    ),
                    const SizedBox(height: 20),
                    const Text('Input Types inside MagicFormField'),
                    const SizedBox(height: 8),
                    MagicFormField(
                      label: 'Password',
                      appearance: FormFieldAppearance.filled,
                      size: size,
                      disabled: disabled,
                      child: MagicTextInput(
                        type: TextInputTypeKind.password,
                        value: 'secret123',
                        size: size,
                        readOnly: readOnly,
                        disabled: disabled,
                      ),
                    ),
                    const SizedBox(height: 12),
                    MagicFormField(
                      label: 'Phone',
                      size: size,
                      disabled: disabled,
                      child: MagicTextInput(
                        type: TextInputTypeKind.tel,
                        placeholder: '+1 (555) 010-9988',
                        size: size,
                        readOnly: readOnly,
                        disabled: disabled,
                      ),
                    ),
                    const SizedBox(height: 12),
                    MagicFormField(
                      label: 'Quantity',
                      errorText: 'Must be greater than 0',
                      size: size,
                      disabled: disabled,
                      child: MagicTextInput(
                        type: TextInputTypeKind.number,
                        value: '0',
                        invalid: true,
                        size: size,
                        readOnly: readOnly,
                        disabled: disabled,
                      ),
                    ),
                  ],
                ),
              ),
            ),
          );
        },
      ),
      ShowcaseExample(
        name: 'Sizes & Color Intents',
        builder: (_) => const Center(
          child: SizedBox(
            width: 340,
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: <Widget>[
                MagicTextInput(size: AtomicSize.xs, placeholder: 'XS Input'),
                SizedBox(height: 8),
                MagicTextInput(size: AtomicSize.sm, placeholder: 'SM Input'),
                SizedBox(height: 8),
                MagicTextInput(size: AtomicSize.md, placeholder: 'MD Input'),
                SizedBox(height: 8),
                MagicTextInput(size: AtomicSize.lg, placeholder: 'LG Input'),
                SizedBox(height: 8),
                MagicTextInput(size: AtomicSize.xl, placeholder: 'XL Input'),
              ],
            ),
          ),
        ),
      ),
      ShowcaseExample(
        name: 'Disabled & Loading States',
        builder: (_) => const Center(
          child: SizedBox(
            width: 340,
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: <Widget>[
                MagicTextInput(disabled: true, value: 'Disabled value'),
                SizedBox(height: 12),
                MagicTextInput(readOnly: true, value: 'Read-only value'),
              ],
            ),
          ),
        ),
      ),
      ShowcaseExample(
        name: 'Error & Edge Cases',
        builder: (_) => const Center(
          child: SizedBox(
            width: 340,
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: <Widget>[
                MagicTextInput(
                  invalid: true,
                  value: 'invalid-long-endpoint-value-exceeding-width',
                ),
                SizedBox(height: 12),
                MagicTextInput(
                  invalid: true,
                  placeholder: 'Required field cannot be empty',
                ),
              ],
            ),
          ),
        ),
      ),
      ShowcaseExample(
        name: 'Custom Slots & Icons',
        builder: (_) => const Center(
          child: SizedBox(
            width: 340,
            child: MagicFormField(
              label: 'Work Email',
              hint: 'Wrapped inside MagicFormField',
              prefix: Icon(Icons.mail_outline),
              child: MagicTextInput(
                type: TextInputTypeKind.email,
                placeholder: 'ada@mono-magic.dev',
              ),
            ),
          ),
        ),
      ),
      ShowcaseExample(
        name: 'Dark Theme Preview',
        builder: (_) => Center(
          child: darkThemePreview(
            const SizedBox(
              width: 340,
              child: Column(
                mainAxisSize: MainAxisSize.min,
                children: <Widget>[
                  MagicTextInput(
                    type: TextInputTypeKind.email,
                    value: 'dark@mono-magic.dev',
                  ),
                  SizedBox(height: 12),
                  MagicTextInput(invalid: true, value: 'invalid-token'),
                ],
              ),
            ),
          ),
        ),
      ),
    ],
  );
}
