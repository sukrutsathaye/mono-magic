/// Preview-only themed gallery of every exported Flutter widget.
library;

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:fl_mat/fl_mat.dart';

import 'catalog.dart';
import 'models.dart';
import 'snippets.dart';

const _pages = <String>[
  'Overview',
  'Colors',
  'Typography',
  'Icons',
  'Components',
];
const _pageIcons = <IconData>[
  Icons.home_outlined,
  Icons.palette_outlined,
  Icons.text_fields,
  Icons.star_outline,
  Icons.dashboard_outlined,
];

class MagicShowcaseApp extends StatefulWidget {
  const MagicShowcaseApp({super.key});
  @override
  State<MagicShowcaseApp> createState() => _MagicShowcaseAppState();
}

class _MagicShowcaseAppState extends State<MagicShowcaseApp> {
  MagicPaletteName _palette = MagicPaletteName.azureBlue;
  int _page = 0;
  @override
  Widget build(BuildContext context) => MaterialApp(
    title: 'Magic · Flutter Material showcase',
    debugShowCheckedModeBanner: false,
    theme: MagicTheme.byPalette(_palette),
    home: Builder(
      builder: (context) {
        final wide = MediaQuery.sizeOf(context).width >= 900;
        final theme = Theme.of(context);
        final s = theme.colorScheme;
        final content = switch (_page) {
          0 => _Overview(
            palette: _palette,
            onTheme: (p) => setState(() => _palette = p),
            onBrowse: () => setState(() => _page = 4),
          ),
          1 => _Colors(palette: _palette),
          2 => _Typography(palette: _palette),
          3 => _Icons(palette: _palette),
          _ => const _Components(),
        };
        return Scaffold(
          appBar: AppBar(
            backgroundColor: s.surfaceContainer,
            title: Row(
              children: <Widget>[
                Container(
                  width: 40,
                  height: 40,
                  alignment: Alignment.center,
                  decoration: BoxDecoration(
                    color: s.primary,
                    borderRadius: BorderRadius.circular(_palette.radius),
                  ),
                  child: Text(
                    'M',
                    style: theme.textTheme.titleLarge?.copyWith(
                      color: s.onPrimary,
                    ),
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: <Widget>[
                      Text('Magic', style: theme.textTheme.titleMedium),
                      Text(
                        'Flutter Material',
                        style: theme.textTheme.labelSmall,
                      ),
                    ],
                  ),
                ),
              ],
            ),
            actions: <Widget>[
              Padding(
                padding: const EdgeInsets.only(right: 16),
                child: DropdownButtonHideUnderline(
                  child: DropdownButton<MagicPaletteName>(
                    value: _palette,
                    onChanged: (p) {
                      if (p != null) setState(() => _palette = p);
                    },
                    items: <DropdownMenuItem<MagicPaletteName>>[
                      for (final p in MagicPaletteName.values)
                        DropdownMenuItem(value: p, child: Text(p.displayName)),
                    ],
                  ),
                ),
              ),
            ],
          ),
          body: wide
              ? Row(
                  children: <Widget>[
                    NavigationRail(
                      selectedIndex: _page,
                      labelType: NavigationRailLabelType.all,
                      onDestinationSelected: (n) => setState(() => _page = n),
                      destinations: <NavigationRailDestination>[
                        for (var i = 0; i < _pages.length; i++)
                          NavigationRailDestination(
                            icon: Icon(_pageIcons[i]),
                            label: Text(_pages[i]),
                          ),
                      ],
                    ),
                    VerticalDivider(width: 1, color: s.outlineVariant),
                    Expanded(child: content),
                  ],
                )
              : content,
          bottomNavigationBar: wide
              ? null
              : NavigationBar(
                  selectedIndex: _page,
                  onDestinationSelected: (n) => setState(() => _page = n),
                  destinations: <NavigationDestination>[
                    for (var i = 0; i < _pages.length; i++)
                      NavigationDestination(
                        icon: Icon(_pageIcons[i]),
                        label: _pages[i],
                      ),
                  ],
                ),
        );
      },
    ),
  );
}

class _Body extends StatelessWidget {
  const _Body({required this.children});
  final List<Widget> children;
  @override
  Widget build(BuildContext context) => SingleChildScrollView(
    padding: const EdgeInsets.fromLTRB(24, 32, 24, 64),
    child: Align(
      alignment: Alignment.topLeft,
      child: ConstrainedBox(
        constraints: const BoxConstraints(maxWidth: 1120),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: children,
        ),
      ),
    ),
  );
}

class _Heading extends StatelessWidget {
  const _Heading(this.title, this.lead);
  final String title, lead;
  @override
  Widget build(BuildContext context) {
    final t = Theme.of(context);
    return Padding(
      padding: const EdgeInsets.only(bottom: 24),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: <Widget>[
          Text(title, style: t.textTheme.headlineLarge),
          const SizedBox(height: 8),
          Text(
            lead,
            style: t.textTheme.bodyLarge?.copyWith(
              color: t.colorScheme.onSurfaceVariant,
            ),
          ),
        ],
      ),
    );
  }
}

class _Overview extends StatelessWidget {
  const _Overview({
    required this.palette,
    required this.onTheme,
    required this.onBrowse,
  });
  final MagicPaletteName palette;
  final ValueChanged<MagicPaletteName> onTheme;
  final VoidCallback onBrowse;
  @override
  Widget build(BuildContext context) {
    final t = Theme.of(context);
    final s = t.colorScheme;
    return _Body(
      children: <Widget>[
        Container(
          width: double.infinity,
          padding: const EdgeInsets.all(32),
          decoration: BoxDecoration(
            color: s.primaryContainer,
            borderRadius: BorderRadius.circular(palette.radius * 2),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: <Widget>[
              Text(
                'FL_MAT',
                style: t.textTheme.labelLarge?.copyWith(
                  color: s.onPrimaryContainer,
                ),
              ),
              const SizedBox(height: 16),
              Text(
                'Magic for Flutter Material',
                style: t.textTheme.displaySmall?.copyWith(
                  color: s.onPrimaryContainer,
                ),
              ),
              const SizedBox(height: 16),
              Text(
                'Material 3 widgets, shown live in every theme.',
                style: t.textTheme.bodyLarge?.copyWith(
                  color: s.onPrimaryContainer,
                ),
              ),
              const SizedBox(height: 24),
              MagicButton(
                label: 'Browse components',
                trailingIconName: 'arrow_forward',
                onPressed: onBrowse,
              ),
              const SizedBox(height: 24),
              Text(
                '${showcaseCatalog.length} widgets · ${showcaseCatalog.fold<int>(0, (n, e) => n + e.useCases.length)} live examples · ${MagicPaletteName.values.length} themes',
                style: t.textTheme.titleMedium?.copyWith(
                  color: s.onPrimaryContainer,
                ),
              ),
            ],
          ),
        ),
        const SizedBox(height: 32),
        Text('Themes', style: t.textTheme.titleLarge),
        const SizedBox(height: 16),
        Wrap(
          spacing: 16,
          runSpacing: 16,
          children: <Widget>[
            for (final p in MagicPaletteName.values)
              SizedBox(
                width: 256,
                child: Card(
                  child: InkWell(
                    onTap: () => onTheme(p),
                    child: Padding(
                      padding: const EdgeInsets.all(16),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: <Widget>[
                          Wrap(
                            spacing: 4,
                            children: <Widget>[
                              for (final c in <Color>[
                                MagicTheme.byPalette(p).colorScheme.primary,
                                MagicTheme.byPalette(p).colorScheme.secondary,
                                MagicTheme.byPalette(p).colorScheme.tertiary,
                              ])
                                Container(
                                  width: 24,
                                  height: 24,
                                  decoration: BoxDecoration(
                                    color: c,
                                    shape: BoxShape.circle,
                                  ),
                                ),
                            ],
                          ),
                          const SizedBox(height: 12),
                          Text(p.displayName, style: t.textTheme.titleMedium),
                          const SizedBox(height: 4),
                          Text(p.description, style: t.textTheme.bodyMedium),
                          const SizedBox(height: 8),
                          Text(
                            '${p.displayFontFamily} / ${p.bodyFontFamily}\n${p.iconStyle.name} icons · ${p.radius.round()}px corners',
                            style: t.textTheme.labelSmall,
                          ),
                        ],
                      ),
                    ),
                  ),
                ),
              ),
          ],
        ),
      ],
    );
  }
}

class _Colors extends StatelessWidget {
  const _Colors({required this.palette});
  final MagicPaletteName palette;
  @override
  Widget build(BuildContext context) {
    final t = Theme.of(context);
    final s = t.colorScheme;
    final m = t.extension<MagicSemanticColors>() ?? MagicSemanticColors.light;
    final roles = <(String, Color, Color)>[
      ('primary', s.primary, s.onPrimary),
      ('primaryContainer', s.primaryContainer, s.onPrimaryContainer),
      ('secondary', s.secondary, s.onSecondary),
      ('secondaryContainer', s.secondaryContainer, s.onSecondaryContainer),
      ('tertiary', s.tertiary, s.onTertiary),
      ('tertiaryContainer', s.tertiaryContainer, s.onTertiaryContainer),
      ('error', s.error, s.onError),
      ('errorContainer', s.errorContainer, s.onErrorContainer),
      ('surface', s.surface, s.onSurface),
      ('surfaceContainerLowest', s.surfaceContainerLowest, s.onSurface),
      ('surfaceContainerLow', s.surfaceContainerLow, s.onSurface),
      ('surfaceContainer', s.surfaceContainer, s.onSurface),
      ('surfaceContainerHigh', s.surfaceContainerHigh, s.onSurface),
      ('surfaceContainerHighest', s.surfaceContainerHighest, s.onSurface),
      ('inverseSurface', s.inverseSurface, s.onInverseSurface),
      ('outline', s.outline, s.surface),
      ('outlineVariant', s.outlineVariant, s.onSurface),
      ('success', m.success, m.onSuccess),
      ('successContainer', m.successContainer, m.onSuccessContainer),
      ('warning', m.warning, m.onWarning),
      ('warningContainer', m.warningContainer, m.onWarningContainer),
      ('neutral', m.neutral, m.onNeutral),
      ('neutralContainer', m.neutralContainer, m.onNeutralContainer),
    ];
    return _Body(
      children: <Widget>[
        _Heading(
          'Colors',
          'Material 3 roles for ${palette.displayName}. Foregrounds appear on their intended surfaces.',
        ),
        Wrap(
          spacing: 16,
          runSpacing: 16,
          children: <Widget>[
            for (final (name, color, on) in roles)
              Container(
                width: 256,
                height: 112,
                padding: const EdgeInsets.all(16),
                decoration: BoxDecoration(
                  color: color,
                  borderRadius: BorderRadius.circular(palette.radius),
                  border: Border.all(color: s.outlineVariant),
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: <Widget>[
                    Text(
                      name,
                      style: t.textTheme.titleSmall?.copyWith(color: on),
                    ),
                    const Spacer(),
                    Text(
                      '${name.startsWith('success') || name.startsWith('warning') || name.startsWith('neutral') ? 'MagicSemanticColors' : 'colorScheme'}.$name',
                      style: t.textTheme.labelSmall?.copyWith(color: on),
                    ),
                  ],
                ),
              ),
          ],
        ),
      ],
    );
  }
}

class _Typography extends StatelessWidget {
  const _Typography({required this.palette});
  final MagicPaletteName palette;
  @override
  Widget build(BuildContext context) {
    final t = Theme.of(context);
    final x = t.textTheme;
    final scale = <(String, TextStyle?)>[
      ('displayLarge', x.displayLarge),
      ('displayMedium', x.displayMedium),
      ('displaySmall', x.displaySmall),
      ('headlineLarge', x.headlineLarge),
      ('headlineMedium', x.headlineMedium),
      ('headlineSmall', x.headlineSmall),
      ('titleLarge', x.titleLarge),
      ('titleMedium', x.titleMedium),
      ('titleSmall', x.titleSmall),
      ('bodyLarge', x.bodyLarge),
      ('bodyMedium', x.bodyMedium),
      ('bodySmall', x.bodySmall),
      ('labelLarge', x.labelLarge),
      ('labelMedium', x.labelMedium),
      ('labelSmall', x.labelSmall),
    ];
    return _Body(
      children: <Widget>[
        _Heading(
          'Typography',
          '${palette.displayFontFamily} headings · ${palette.bodyFontFamily} body text. The host app must bundle the chosen typefaces.',
        ),
        for (final (name, style) in scale) ...<Widget>[
          Text(
            'textTheme.$name',
            style: x.labelSmall?.copyWith(
              color: t.colorScheme.onSurfaceVariant,
            ),
          ),
          const SizedBox(height: 4),
          Text(
            name.startsWith('body')
                ? 'Matter falling toward a black hole forms an accretion disk that heats up and emits X-rays.'
                : name.startsWith('label')
                ? 'Publish changes'
                : 'Learn by reflecting',
            style: style,
          ),
          Divider(height: 32, color: t.colorScheme.outlineVariant),
        ],
      ],
    );
  }
}

class _Icons extends StatefulWidget {
  const _Icons({required this.palette});
  final MagicPaletteName palette;
  @override
  State<_Icons> createState() => _IconsState();
}

class _IconsState extends State<_Icons> {
  String _query = '';
  @override
  Widget build(BuildContext context) {
    final t = Theme.of(context);
    final names =
        magicIconMap.keys
            .where((n) => n.contains(_query.toLowerCase().replaceAll(' ', '_')))
            .toList()
          ..sort();
    return _Body(
      children: <Widget>[
        _Heading(
          'Iconography',
          'Every named icon supported by MagicIcon. ${widget.palette.displayName} prefers ${widget.palette.iconStyle.name} icons; native apps choose the matching IconData.',
        ),
        Wrap(
          spacing: 16,
          children: <Widget>[
            for (final (label, data) in <(String, IconData)>[
              ('filled', Icons.home),
              ('outlined', Icons.home_outlined),
              ('rounded', Icons.home_rounded),
              ('sharp', Icons.home_sharp),
            ])
              Column(children: <Widget>[Icon(data, size: 32), Text(label)]),
          ],
        ),
        const SizedBox(height: 24),
        SizedBox(
          width: 360,
          child: TextField(
            decoration: const InputDecoration(
              labelText: 'Search icons by name',
              prefixIcon: Icon(Icons.search),
              border: OutlineInputBorder(),
            ),
            onChanged: (v) => setState(() => _query = v),
          ),
        ),
        const SizedBox(height: 8),
        Text(
          '${names.length} of ${magicIconMap.length} icons',
          style: t.textTheme.labelSmall,
        ),
        const SizedBox(height: 16),
        Wrap(
          spacing: 8,
          runSpacing: 8,
          children: <Widget>[
            for (final n in names)
              Container(
                width: 120,
                height: 88,
                padding: const EdgeInsets.all(8),
                decoration: BoxDecoration(
                  color: t.colorScheme.surfaceContainerLow,
                  borderRadius: BorderRadius.circular(widget.palette.radius),
                ),
                child: Column(
                  children: <Widget>[
                    MagicIcon(iconName: n),
                    const SizedBox(height: 8),
                    Text(
                      n,
                      maxLines: 2,
                      textAlign: TextAlign.center,
                      style: t.textTheme.labelSmall,
                    ),
                  ],
                ),
              ),
          ],
        ),
      ],
    );
  }
}

class _Components extends StatefulWidget {
  const _Components();
  @override
  State<_Components> createState() => _ComponentsState();
}

class _ComponentsState extends State<_Components> {
  String _query = '';
  ShowcaseEntry _selected = showcaseCatalog.first;
  bool _detail = false;
  @override
  Widget build(BuildContext context) {
    final t = Theme.of(context);
    final wide = MediaQuery.sizeOf(context).width >= 900;
    final filtered = showcaseCatalog
        .where((e) => e.name.toLowerCase().contains(_query.toLowerCase()))
        .toList();
    final sidebar = Column(
      children: <Widget>[
        Padding(
          padding: const EdgeInsets.all(16),
          child: TextField(
            decoration: const InputDecoration(
              labelText: 'Search components',
              prefixIcon: Icon(Icons.search),
              border: OutlineInputBorder(),
              isDense: true,
            ),
            onChanged: (v) => setState(() => _query = v),
          ),
        ),
        Text(
          '${filtered.length} of ${showcaseCatalog.length} components',
          style: t.textTheme.labelSmall,
        ),
        Expanded(
          child: ListView(
            children: <Widget>[
              for (final group in <String>[
                'Atoms',
                'Molecules',
                'Organisms',
              ]) ...<Widget>[
                Padding(
                  padding: const EdgeInsets.fromLTRB(16, 16, 16, 4),
                  child: Text(group, style: t.textTheme.labelSmall),
                ),
                for (final e in filtered.where((e) => e.group == group))
                  ListTile(
                    dense: true,
                    title: Text(e.name),
                    selected: e == _selected,
                    selectedTileColor: t.colorScheme.secondaryContainer,
                    onTap: () => setState(() {
                      _selected = e;
                      _detail = true;
                    }),
                  ),
              ],
            ],
          ),
        ),
      ],
    );
    final detail = _Detail(
      key: ValueKey(_selected.name),
      entry: _selected,
      onBack: wide ? null : () => setState(() => _detail = false),
    );
    return wide
        ? Row(
            children: <Widget>[
              SizedBox(width: 260, child: sidebar),
              VerticalDivider(width: 1, color: t.colorScheme.outlineVariant),
              Expanded(child: detail),
            ],
          )
        : _detail
        ? detail
        : sidebar;
  }
}

class _Detail extends StatefulWidget {
  const _Detail({required this.entry, this.onBack, super.key});
  final ShowcaseEntry entry;
  final VoidCallback? onBack;
  @override
  State<_Detail> createState() => _DetailState();
}

class _DetailState extends State<_Detail> {
  late ShowcaseExample _example = widget.entry.useCases.first;
  @override
  Widget build(BuildContext context) {
    final t = Theme.of(context);
    return LayoutBuilder(
      builder: (context, box) => _Body(
        children: <Widget>[
          if (widget.onBack != null)
            TextButton.icon(
              onPressed: widget.onBack,
              icon: const Icon(Icons.arrow_back),
              label: const Text('All components'),
            ),
          _Heading(
            widget.entry.name,
            '${widget.entry.group} · ${widget.entry.useCases.length} live examples',
          ),
          Wrap(
            spacing: 8,
            runSpacing: 8,
            children: <Widget>[
              for (final e in widget.entry.useCases)
                ChoiceChip(
                  label: Text(e.name),
                  selected: e == _example,
                  onSelected: (_) => setState(() => _example = e),
                ),
            ],
          ),
          const SizedBox(height: 24),
          Text(_example.name, style: t.textTheme.titleMedium),
          const SizedBox(height: 16),
          Container(
            width: double.infinity,
            height: 640,
            decoration: BoxDecoration(
              color: t.colorScheme.surfaceContainerLowest,
              border: Border.all(color: t.colorScheme.outlineVariant),
            ),
            child: ClipRect(
              child: Builder(
                key: ValueKey(_example.name),
                builder: _example.builder,
              ),
            ),
          ),
          ExpansionTile(
            title: const Text('Show code'),
            childrenPadding: const EdgeInsets.all(16),
            children: <Widget>[
              Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: <Widget>[
                  Expanded(
                    child: SelectableText(
                      showcaseSnippets['${widget.entry.name}::${_example.name}'] ??
                          '${widget.entry.name}()',
                      style: t.textTheme.bodySmall?.copyWith(
                        fontFamily: 'monospace',
                      ),
                    ),
                  ),
                  IconButton(
                    tooltip: 'Copy code',
                    icon: const Icon(Icons.content_copy),
                    onPressed: () => Clipboard.setData(
                      ClipboardData(
                        text:
                            showcaseSnippets['${widget.entry.name}::${_example.name}'] ??
                            widget.entry.name,
                      ),
                    ),
                  ),
                ],
              ),
            ],
          ),
        ],
      ),
    );
  }
}
