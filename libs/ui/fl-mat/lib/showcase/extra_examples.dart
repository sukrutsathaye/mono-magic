/// Additional exported building blocks not included in Widgetbook's catalog.
library;

import 'package:flutter/material.dart';
import 'package:fl_mat/fl_mat.dart';

import 'models.dart';

final List<ShowcaseEntry> extraEntries = <ShowcaseEntry>[
  ShowcaseEntry(
    name: 'MagicIcon',
    useCases: <ShowcaseExample>[
      ShowcaseExample(
        name: 'Named icons',
        builder: (context) => const Wrap(
          spacing: 16,
          children: <Widget>[
            MagicIcon(iconName: 'home'),
            MagicIcon(iconName: 'favorite', size: 32),
            MagicIcon(iconName: 'settings', size: 40),
          ],
        ),
      ),
    ],
  ),
  ShowcaseEntry(
    name: 'MagicAvatarGroup',
    useCases: <ShowcaseExample>[
      ShowcaseExample(
        name: 'Team with overflow',
        builder: (context) => const MagicAvatarGroup(
          max: 3,
          items: <AvatarGroupItem>[
            AvatarGroupItem(name: 'Ada Lovelace'),
            AvatarGroupItem(name: 'Grace Hopper'),
            AvatarGroupItem(name: 'Alan Turing'),
            AvatarGroupItem(name: 'Katherine Johnson'),
          ],
        ),
      ),
    ],
  ),
  ShowcaseEntry(
    name: 'MagicFormFieldScope',
    useCases: <ShowcaseExample>[
      ShowcaseExample(
        name: 'Inherited field settings',
        builder: (context) => const MagicFormFieldScope(
          label: 'Work email',
          hint: 'Used only for sign-in.',
          child: MagicTextInput(
            type: TextInputTypeKind.email,
            value: 'ada@analytical.engine',
          ),
        ),
      ),
    ],
  ),
];
