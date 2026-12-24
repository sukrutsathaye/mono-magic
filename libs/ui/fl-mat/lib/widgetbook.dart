/// Widgetbook 3.25 catalog shell for `fl_mat` configured with all 11 Material 3
/// palettes, ViewportAddon, TextScaleAddon, AlignmentAddon, and InspectorAddon.
library;

import 'package:flutter/material.dart';
import 'package:widgetbook/widgetbook.dart';

import 'widgetbook/atoms/badge_use_cases.dart';
import 'widgetbook/atoms/button_toggle_use_cases.dart';
import 'widgetbook/atoms/button_use_cases.dart';
import 'widgetbook/atoms/check_box_use_cases.dart';
import 'widgetbook/atoms/chip_use_cases.dart';
import 'widgetbook/atoms/progress_indicator_use_cases.dart';
import 'widgetbook/atoms/radio_button_use_cases.dart';
import 'widgetbook/atoms/slide_toggle_use_cases.dart';
import 'widgetbook/atoms/slider_use_cases.dart';
import 'widgetbook/atoms/text_input_use_cases.dart';
import 'widgetbook/atoms/tool_tip_use_cases.dart';
import 'widgetbook/molecules/accordion_use_cases.dart';
import 'widgetbook/molecules/alert_use_cases.dart';
import 'widgetbook/molecules/avatar_use_cases.dart';
import 'widgetbook/molecules/breadcrumbs_use_cases.dart';
import 'widgetbook/molecules/card_use_cases.dart';
import 'widgetbook/molecules/date_picker_use_cases.dart';
import 'widgetbook/molecules/dialog_use_cases.dart';
import 'widgetbook/molecules/form_field_use_cases.dart';
import 'widgetbook/molecules/list_item_use_cases.dart';
import 'widgetbook/molecules/menu_use_cases.dart';
import 'widgetbook/molecules/pagination_use_cases.dart';
import 'widgetbook/molecules/rating_use_cases.dart';
import 'widgetbook/molecules/search_bar_use_cases.dart';
import 'widgetbook/molecules/select_use_cases.dart';
import 'widgetbook/molecules/stepper_use_cases.dart';
import 'widgetbook/molecules/tabs_use_cases.dart';
import 'widgetbook/molecules/toast_use_cases.dart';
import 'widgetbook/organisms/auth_form_use_cases.dart';
import 'widgetbook/organisms/data_table_use_cases.dart';
import 'widgetbook/organisms/navbar_use_cases.dart';
import 'widgetbook/organisms/notification_feed_use_cases.dart';
import 'widgetbook/organisms/showcase_catalog_use_cases.dart';
import 'widgetbook/organisms/sidebar_use_cases.dart';
import 'widgetbook/widgetbook_helpers.dart';

/// Launches the `fl_mat` Widgetbook 3.25 catalog application.
void main() {
  runApp(const MagicWidgetbookApp());
}

/// Root Widgetbook 3.25 Material application for the `fl_mat` UI library.
class MagicWidgetbookApp extends StatelessWidget {
  /// Creates a [MagicWidgetbookApp].
  const MagicWidgetbookApp({super.key});

  @override
  Widget build(BuildContext context) {
    return Widgetbook.material(
      addons: <WidgetbookAddon<dynamic>>[
        MaterialThemeAddon(themes: magicWidgetbookThemes),
        ViewportAddon(magicWidgetbookViewports),
        TextScaleAddon(min: 0.75, max: 2.0, initialScale: 1.0),
        AlignmentAddon(),
        InspectorAddon(),
      ],
      directories: <WidgetbookNode>[
        WidgetbookCategory(
          name: 'Atoms',
          children: <WidgetbookNode>[
            buildBadgeComponent(),
            buildButtonComponent(),
            buildButtonToggleComponent(),
            buildCheckBoxComponent(),
            buildChipComponent(),
            buildProgressIndicatorComponent(),
            buildRadioButtonComponent(),
            buildSlideToggleComponent(),
            buildSliderComponent(),
            buildTextInputComponent(),
            buildToolTipComponent(),
          ],
        ),
        WidgetbookCategory(
          name: 'Molecules',
          children: <WidgetbookNode>[
            buildMagicAccordionComponent(),
            buildMagicAlertComponent(),
            buildMagicAvatarComponent(),
            buildMagicBreadcrumbsComponent(),
            buildMagicCardComponent(),
            buildMagicDatePickerComponent(),
            buildMagicDialogComponent(),
            buildMagicFormFieldComponent(),
            buildMagicListItemComponent(),
            buildMagicMenuComponent(),
            buildMagicPaginationComponent(),
            buildMagicRatingComponent(),
            buildMagicSearchBarComponent(),
            buildMagicSelectComponent(),
            buildMagicStepperComponent(),
            buildMagicTabsComponent(),
            buildMagicToastComponent(),
          ],
        ),
        WidgetbookCategory(
          name: 'Organisms',
          children: <WidgetbookNode>[
            buildMagicAuthFormComponent(),
            buildMagicDataTableComponent(),
            buildMagicNavbarComponent(),
            buildMagicNotificationFeedComponent(),
            buildMagicShowcaseCatalogComponent(),
            buildMagicSidebarComponent(),
          ],
        ),
      ],
    );
  }
}
