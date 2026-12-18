/// Initial presets for showcase specimens; live widget input is still interactive.
library;

import 'package:fl_mat/fl_mat.dart';
import 'package:flutter/material.dart';

ColorIntent colorIntentKnob(
  BuildContext context, {
  String label = 'Color Intent',
  ColorIntent initialValue = ColorIntent.primary,
}) => initialValue;
AtomicSize atomicSizeKnob(
  BuildContext context, {
  String label = 'Size',
  AtomicSize initialValue = AtomicSize.md,
}) => initialValue;
ButtonVariant buttonVariantKnob(
  BuildContext context, {
  String label = 'Variant',
  ButtonVariant initialValue = ButtonVariant.filled,
}) => initialValue;
FormFieldAppearance formFieldAppearanceKnob(
  BuildContext context, {
  String label = 'Appearance',
  FormFieldAppearance initialValue = FormFieldAppearance.outlined,
}) => initialValue;
Widget darkThemePreview(Widget child) => child;

bool showcaseInitialBool(bool value) => value;
