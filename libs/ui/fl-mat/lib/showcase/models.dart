/// Preview-only models for the themed showcase.
library;

import 'package:flutter/material.dart';

class ShowcaseEntry {
  const ShowcaseEntry({
    required this.name,
    required this.useCases,
    this.isInitiallyExpanded = false,
  });
  final String name;
  final List<ShowcaseExample> useCases;
  final bool isInitiallyExpanded;
  String get group => name == 'MagicIcon'
      ? 'Atoms'
      : const {
          'MagicNavbar',
          'MagicDataTable',
          'MagicAuthForm',
          'MagicSidebar',
          'MagicNotificationFeed',
          'MagicShowcaseCatalog',
        }.contains(name)
      ? 'Organisms'
      : const {
          'MagicBadge',
          'MagicButton',
          'MagicButtonToggle',
          'MagicCheckBox',
          'MagicChip',
          'MagicProgressIndicator',
          'MagicRadioButton',
          'MagicSlideToggle',
          'MagicSlider',
          'MagicTextInput',
          'MagicToolTip',
        }.contains(name)
      ? 'Atoms'
      : 'Molecules';
}

class ShowcaseExample {
  const ShowcaseExample({required this.name, required this.builder});
  final String name;
  final WidgetBuilder builder;
}
