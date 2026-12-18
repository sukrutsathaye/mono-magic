/// Showcase 3.25 use cases for [MagicButton].
library;

import 'package:fl_mat/fl_mat.dart';
import 'package:flutter/material.dart';

import '../../models.dart';

import '../../helpers.dart';

/// Builds the [ShowcaseEntry] catalog entry for [MagicButton].
ShowcaseEntry buildButtonComponent() {
  return ShowcaseEntry(
    name: 'MagicButton',
    isInitiallyExpanded: false,
    useCases: <ShowcaseExample>[
      ShowcaseExample(
        name: 'Interactive Playground',
        builder: (context) {
          final label = 'Save Changes';
          final variant = buttonVariantKnob(context);
          final kind = ButtonKind.standard;
          final shape = ButtonShape.standard;
          final color = colorIntentKnob(context);
          final size = atomicSizeKnob(context);
          final loading = showcaseInitialBool(false);
          final disabled = showcaseInitialBool(false);
          final disabledInteractive = showcaseInitialBool(false);

          return Center(
            child: MagicButton(
              label: label,
              variant: variant,
              kind: kind,
              shape: shape,
              color: color,
              size: size,
              loading: loading,
              disabled: disabled,
              disabledInteractive: disabledInteractive,
              leadingIcon: kind == ButtonKind.standard ? null : Icons.add,
              onPressed: () {},
            ),
          );
        },
      ),
      ShowcaseExample(
        name: 'Variants & Kinds Gallery',
        builder: (context) {
          final color = colorIntentKnob(context);
          final size = atomicSizeKnob(context);
          final loading = showcaseInitialBool(false);
          final disabled = showcaseInitialBool(false);

          return Center(
            child: SingleChildScrollView(
              padding: const EdgeInsets.all(24),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                children: <Widget>[
                  Wrap(
                    spacing: 12,
                    runSpacing: 12,
                    alignment: WrapAlignment.center,
                    children: <Widget>[
                      for (final variant in ButtonVariant.values)
                        MagicButton(
                          label: variant.name,
                          variant: variant,
                          color: color,
                          size: size,
                          loading: loading,
                          disabled: disabled,
                          onPressed: () {},
                        ),
                    ],
                  ),
                  const SizedBox(height: 24),
                  Wrap(
                    spacing: 16,
                    runSpacing: 12,
                    alignment: WrapAlignment.center,
                    crossAxisAlignment: WrapCrossAlignment.center,
                    children: <Widget>[
                      MagicButton(
                        label: 'Icon',
                        kind: ButtonKind.icon,
                        variant: ButtonVariant.tonal,
                        color: color,
                        size: size,
                        loading: loading,
                        disabled: disabled,
                        leadingIcon: Icons.favorite,
                        onPressed: () {},
                      ),
                      MagicButton(
                        label: 'Mini FAB',
                        kind: ButtonKind.miniFab,
                        color: color,
                        size: size,
                        loading: loading,
                        disabled: disabled,
                        leadingIcon: Icons.edit,
                        onPressed: () {},
                      ),
                      MagicButton(
                        label: 'FAB',
                        kind: ButtonKind.fab,
                        color: color,
                        size: size,
                        loading: loading,
                        disabled: disabled,
                        leadingIcon: Icons.add,
                        onPressed: () {},
                      ),
                      MagicButton(
                        label: 'Extended FAB',
                        kind: ButtonKind.extendedFab,
                        color: color,
                        size: size,
                        loading: loading,
                        disabled: disabled,
                        leadingIcon: Icons.navigation,
                        onPressed: () {},
                      ),
                    ],
                  ),
                ],
              ),
            ),
          );
        },
      ),
      ShowcaseExample(
        name: 'Shapes, Sizes & Colors Gallery',
        builder: (context) {
          final variant = buttonVariantKnob(context);
          final disabled = showcaseInitialBool(false);

          return Center(
            child: SingleChildScrollView(
              padding: const EdgeInsets.all(24),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                children: <Widget>[
                  Wrap(
                    spacing: 12,
                    runSpacing: 12,
                    alignment: WrapAlignment.center,
                    children: <Widget>[
                      for (final shape in ButtonShape.values)
                        MagicButton(
                          label: shape.name,
                          shape: shape,
                          variant: variant,
                          disabled: disabled,
                          onPressed: () {},
                        ),
                    ],
                  ),
                  const SizedBox(height: 20),
                  Wrap(
                    spacing: 12,
                    runSpacing: 12,
                    alignment: WrapAlignment.center,
                    crossAxisAlignment: WrapCrossAlignment.center,
                    children: <Widget>[
                      for (final size in AtomicSize.values)
                        MagicButton(
                          label: size.name.toUpperCase(),
                          size: size,
                          variant: ButtonVariant.outlined,
                          disabled: disabled,
                          onPressed: () {},
                        ),
                    ],
                  ),
                  const SizedBox(height: 20),
                  Wrap(
                    spacing: 12,
                    runSpacing: 12,
                    alignment: WrapAlignment.center,
                    children: <Widget>[
                      for (final intent in ColorIntent.values)
                        MagicButton(
                          label: intent.name,
                          color: intent,
                          variant: variant,
                          disabled: disabled,
                          onPressed: () {},
                        ),
                    ],
                  ),
                ],
              ),
            ),
          );
        },
      ),
      ShowcaseExample(
        name: 'Loading & Icons Gallery',
        builder: (context) {
          final color = colorIntentKnob(context);
          final size = atomicSizeKnob(context);

          return Center(
            child: Wrap(
              spacing: 16,
              runSpacing: 16,
              alignment: WrapAlignment.center,
              children: <Widget>[
                MagicButton(
                  label: 'Upload',
                  leadingIconName: 'cloud_upload',
                  color: color,
                  size: size,
                  onPressed: () {},
                ),
                MagicButton(
                  label: 'Next Step',
                  variant: ButtonVariant.tonal,
                  trailingIconName: 'arrow_forward',
                  color: color,
                  size: size,
                  onPressed: () {},
                ),
                MagicButton(
                  label: 'Submit',
                  loading: true,
                  loadingLabel: 'Submitting...',
                  color: color,
                  size: size,
                ),
                MagicButton(
                  label: 'Disabled',
                  disabled: true,
                  color: color,
                  size: size,
                ),
                MagicButton(
                  label: 'Interactive Disabled',
                  disabled: true,
                  disabledInteractive: true,
                  variant: ButtonVariant.outlined,
                  color: color,
                  size: size,
                ),
              ],
            ),
          );
        },
      ),
      ShowcaseExample(
        name: 'Error & Edge Cases',
        builder: (_) => Center(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: <Widget>[
              MagicButton(
                label: 'Delete Workspace Permanently',
                color: ColorIntent.error,
                leadingIcon: Icons.delete_outline,
                onPressed: () {},
              ),
              const SizedBox(height: 12),
              MagicButton(
                label: 'Confirm Irreversible Action With Very Long Label',
                variant: ButtonVariant.outlined,
                color: ColorIntent.error,
                onPressed: () {},
              ),
            ],
          ),
        ),
      ),
      ShowcaseExample(
        name: 'Dark Theme Preview',
        builder: (_) => Center(
          child: darkThemePreview(
            Wrap(
              spacing: 12,
              runSpacing: 12,
              children: <Widget>[
                MagicButton(
                  label: 'Filled',
                  variant: ButtonVariant.filled,
                  onPressed: () {},
                ),
                MagicButton(
                  label: 'Tonal',
                  variant: ButtonVariant.tonal,
                  onPressed: () {},
                ),
                MagicButton(
                  label: 'Outlined',
                  variant: ButtonVariant.outlined,
                  onPressed: () {},
                ),
                MagicButton(
                  label: 'Error',
                  color: ColorIntent.error,
                  onPressed: () {},
                ),
              ],
            ),
          ),
        ),
      ),
    ],
  );
}
