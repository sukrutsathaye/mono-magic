/// Showcase 3.25 use cases for [MagicRating].
library;

import 'package:fl_mat/fl_mat.dart';
import 'package:flutter/material.dart';

import '../../models.dart';

import '../../helpers.dart';

/// Builds the [ShowcaseEntry] catalog entry for [MagicRating].
ShowcaseEntry buildMagicRatingComponent() {
  return ShowcaseEntry(
    name: 'MagicRating',
    isInitiallyExpanded: false,
    useCases: <ShowcaseExample>[
      ShowcaseExample(
        name: 'Interactive Star Rating Playground',
        builder: (context) {
          final precision = MagicRatingPrecision.half;
          final max = 5;
          final color = colorIntentKnob(
            context,
            initialValue: ColorIntent.warning,
          );
          final size = atomicSizeKnob(context);
          final showValue = showcaseInitialBool(true);
          final readOnly = showcaseInitialBool(false);
          final disabled = showcaseInitialBool(false);

          return _RatingPlayground(
            precision: precision,
            max: max,
            color: color,
            size: size,
            showValue: showValue,
            readOnly: readOnly,
            disabled: disabled,
          );
        },
      ),
      ShowcaseExample(
        name: 'Read-Only & Custom Icons',
        builder: (context) => const Center(
          child: Padding(
            padding: EdgeInsets.all(24),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.start,
              children: <Widget>[
                MagicRating(
                  label: 'Verified Score',
                  value: 4.5,
                  precision: MagicRatingPrecision.half,
                  readOnly: true,
                  showValue: true,
                  reviewCount: 256,
                ),
                SizedBox(height: 16),
                MagicRating(
                  label: 'Favorites',
                  defaultValue: 3,
                  icon: 'favorite',
                  emptyIcon: 'favorite_border',
                  color: ColorIntent.error,
                  showValue: true,
                ),
              ],
            ),
          ),
        ),
      ),
      ShowcaseExample(
        name: 'Sizes & Color Intents',
        builder: (_) => const Center(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: <Widget>[
              MagicRating(
                label: 'SM Primary',
                size: AtomicSize.sm,
                color: ColorIntent.primary,
                defaultValue: 5,
              ),
              SizedBox(height: 8),
              MagicRating(
                label: 'MD Tertiary',
                size: AtomicSize.md,
                color: ColorIntent.tertiary,
                defaultValue: 4,
              ),
              SizedBox(height: 8),
              MagicRating(
                label: 'LG Warning',
                size: AtomicSize.lg,
                color: ColorIntent.warning,
                defaultValue: 4.5,
                precision: MagicRatingPrecision.half,
              ),
            ],
          ),
        ),
      ),
      ShowcaseExample(
        name: 'Disabled & Loading States',
        builder: (_) => const Center(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: <Widget>[
              MagicRating(
                label: 'Disabled Rating',
                value: 2,
                disabled: true,
                showValue: true,
              ),
              SizedBox(height: 12),
              MagicRating(
                label: 'Read-Only Rating',
                value: 4.5,
                precision: MagicRatingPrecision.half,
                readOnly: true,
                showValue: true,
              ),
            ],
          ),
        ),
      ),
      ShowcaseExample(
        name: 'Error & Edge Cases',
        builder: (_) => const Center(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: <Widget>[
              MagicRating(
                label: 'Unrated Item',
                value: 0,
                showValue: true,
                reviewCount: 0,
                color: ColorIntent.neutral,
              ),
              SizedBox(height: 12),
              MagicRating(
                label: 'Low Score Alert',
                value: 1,
                showValue: true,
                reviewCount: 14,
                color: ColorIntent.error,
                readOnly: true,
              ),
            ],
          ),
        ),
      ),
      ShowcaseExample(
        name: 'Dark Theme Preview',
        builder: (_) => Center(
          child: darkThemePreview(
            const MagicRating(
              label: 'Dark Mode Rating',
              defaultValue: 4.5,
              precision: MagicRatingPrecision.half,
              showValue: true,
              reviewCount: 89,
              color: ColorIntent.warning,
            ),
          ),
        ),
      ),
    ],
  );
}

class _RatingPlayground extends StatefulWidget {
  const _RatingPlayground({
    required this.precision,
    required this.max,
    required this.color,
    required this.size,
    required this.showValue,
    required this.readOnly,
    required this.disabled,
  });

  final MagicRatingPrecision precision;
  final int max;
  final ColorIntent color;
  final AtomicSize size;
  final bool showValue;
  final bool readOnly;
  final bool disabled;

  @override
  State<_RatingPlayground> createState() => _RatingPlaygroundState();
}

class _RatingPlaygroundState extends State<_RatingPlayground> {
  double _rating = 3.5;
  int _reviews = 128;

  @override
  Widget build(BuildContext context) {
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(24),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: <Widget>[
            MagicRating(
              label: 'Rate Package',
              value: _rating.clamp(0, widget.max.toDouble()),
              max: widget.max,
              precision: widget.precision,
              color: widget.color,
              size: widget.size,
              showValue: widget.showValue,
              reviewCount: _reviews,
              readOnly: widget.readOnly,
              disabled: widget.disabled,
              onChanged: (next) {
                setState(() {
                  _rating = next;
                  _reviews++;
                });
              },
            ),
            const SizedBox(height: 12),
            Text(
              'Current score: ${_rating.toStringAsFixed(1)} / ${widget.max} ($_reviews reviews)',
              style: Theme.of(context).textTheme.bodySmall,
            ),
          ],
        ),
      ),
    );
  }
}
