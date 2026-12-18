/// Complete catalog, reused from the library's real use cases.
library;

import 'examples/atoms/badge_use_cases.dart';
import 'examples/atoms/button_toggle_use_cases.dart';
import 'examples/atoms/button_use_cases.dart';
import 'examples/atoms/check_box_use_cases.dart';
import 'examples/atoms/chip_use_cases.dart';
import 'examples/atoms/progress_indicator_use_cases.dart';
import 'examples/atoms/radio_button_use_cases.dart';
import 'examples/atoms/slide_toggle_use_cases.dart';
import 'examples/atoms/slider_use_cases.dart';
import 'examples/atoms/text_input_use_cases.dart';
import 'examples/atoms/tool_tip_use_cases.dart';
import 'examples/molecules/accordion_use_cases.dart';
import 'examples/molecules/alert_use_cases.dart';
import 'examples/molecules/avatar_use_cases.dart';
import 'examples/molecules/breadcrumbs_use_cases.dart';
import 'examples/molecules/card_use_cases.dart';
import 'examples/molecules/date_picker_use_cases.dart';
import 'examples/molecules/dialog_use_cases.dart';
import 'examples/molecules/form_field_use_cases.dart';
import 'examples/molecules/list_item_use_cases.dart';
import 'examples/molecules/menu_use_cases.dart';
import 'examples/molecules/pagination_use_cases.dart';
import 'examples/molecules/rating_use_cases.dart';
import 'examples/molecules/search_bar_use_cases.dart';
import 'examples/molecules/select_use_cases.dart';
import 'examples/molecules/stepper_use_cases.dart';
import 'examples/molecules/tabs_use_cases.dart';
import 'examples/molecules/toast_use_cases.dart';
import 'examples/organisms/auth_form_use_cases.dart';
import 'examples/organisms/data_table_use_cases.dart';
import 'examples/organisms/navbar_use_cases.dart';
import 'examples/organisms/notification_feed_use_cases.dart';
import 'examples/organisms/showcase_catalog_use_cases.dart';
import 'examples/organisms/sidebar_use_cases.dart';
import 'models.dart';
import 'extra_examples.dart';

final List<ShowcaseEntry> showcaseCatalog = <ShowcaseEntry>[
  buildBadgeComponent(),
  buildButtonToggleComponent(),
  buildButtonComponent(),
  buildCheckBoxComponent(),
  buildChipComponent(),
  buildProgressIndicatorComponent(),
  buildRadioButtonComponent(),
  buildSlideToggleComponent(),
  buildSliderComponent(),
  buildTextInputComponent(),
  buildToolTipComponent(),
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
  buildMagicAuthFormComponent(),
  buildMagicDataTableComponent(),
  buildMagicNavbarComponent(),
  buildMagicNotificationFeedComponent(),
  buildMagicShowcaseCatalogComponent(),
  buildMagicSidebarComponent(),
  ...extraEntries,
];
