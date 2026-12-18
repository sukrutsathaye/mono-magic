import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:fl_mat/showcase/catalog.dart';
import 'package:fl_mat/fl_mat.dart';

void main() {
  test('catalog contains every exported visual widget and scope', () {
    const expected = <String>{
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
      'MagicIcon',
      'MagicFormFieldScope',
      'MagicAccordion',
      'MagicAlert',
      'MagicAvatar',
      'MagicAvatarGroup',
      'MagicBreadcrumbs',
      'MagicCard',
      'MagicDatePicker',
      'MagicDialog',
      'MagicFormField',
      'MagicListItem',
      'MagicMenu',
      'MagicPagination',
      'MagicRating',
      'MagicSearchBar',
      'MagicSelect',
      'MagicStepper',
      'MagicTabs',
      'MagicToast',
      'MagicAuthForm',
      'MagicDataTable',
      'MagicNavbar',
      'MagicNotificationFeed',
      'MagicShowcaseCatalog',
      'MagicSidebar',
    };
    expect(showcaseCatalog.map((e) => e.name).toSet(), expected);
    expect(showcaseCatalog.length, expected.length);
  });
  for (final entry in showcaseCatalog) {
    for (final example in entry.useCases) {
      testWidgets('${entry.name} ${example.name} renders', (tester) async {
        await tester.binding.setSurfaceSize(const Size(1280, 900));
        addTearDown(() => tester.binding.setSurfaceSize(null));
        await tester.pumpWidget(
          MaterialApp(
            theme: MagicTheme.azureBlue,
            home: Scaffold(
              body: SizedBox(
                width: 1100,
                height: 640,
                child: Builder(builder: example.builder),
              ),
            ),
          ),
        );
        await tester.pump(const Duration(milliseconds: 200));
        expect(tester.takeException(), isNull);
        await tester.pumpWidget(const SizedBox());
      });
    }
  }
}
