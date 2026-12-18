/// Showcase 3.25 use cases for [MagicPagination].
library;

import 'package:fl_mat/fl_mat.dart';
import 'package:flutter/material.dart';

import '../../models.dart';

import '../../helpers.dart';

/// Builds the [ShowcaseEntry] catalog entry for [MagicPagination].
ShowcaseEntry buildMagicPaginationComponent() {
  return ShowcaseEntry(
    name: 'MagicPagination',
    isInitiallyExpanded: false,
    useCases: <ShowcaseExample>[
      ShowcaseExample(
        name: 'Interactive Playground',
        builder: (context) {
          final variant = MagicPaginationVariant.outlined;
          final shape = MagicPaginationShape.rounded;
          final color = colorIntentKnob(context);
          final size = atomicSizeKnob(context);
          final totalItems = 145;
          final siblingCount = 1;
          final boundaryCount = 1;
          final showFirstLast = showcaseInitialBool(true);
          final showPageSizeSelector = showcaseInitialBool(true);
          final showTotalCount = showcaseInitialBool(true);
          final disabled = showcaseInitialBool(false);

          return _PaginationPlayground(
            variant: variant,
            shape: shape,
            color: color,
            size: size,
            totalItems: totalItems,
            siblingCount: siblingCount,
            boundaryCount: boundaryCount,
            showFirstLast: showFirstLast,
            showPageSizeSelector: showPageSizeSelector,
            showTotalCount: showTotalCount,
            disabled: disabled,
          );
        },
      ),
      ShowcaseExample(
        name: 'Circular Filled Compact',
        builder: (context) => Center(
          child: Padding(
            padding: const EdgeInsets.all(24),
            child: MagicPagination(
              totalItems: 120,
              pageSize: 10,
              defaultPage: 6,
              variant: MagicPaginationVariant.filled,
              shape: MagicPaginationShape.circular,
              color: ColorIntent.secondary,
              size: AtomicSize.sm,
              onPageChange: (_) {},
            ),
          ),
        ),
      ),
      ShowcaseExample(
        name: 'Sizes & Color Intents',
        builder: (_) => SingleChildScrollView(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: <Widget>[
              MagicPagination(
                totalItems: 60,
                defaultPage: 2,
                size: AtomicSize.sm,
                color: ColorIntent.primary,
                variant: MagicPaginationVariant.filled,
                onPageChange: (_) {},
              ),
              const SizedBox(height: 12),
              MagicPagination(
                totalItems: 60,
                defaultPage: 2,
                size: AtomicSize.lg,
                color: ColorIntent.tertiary,
                variant: MagicPaginationVariant.outlined,
                onPageChange: (_) {},
              ),
            ],
          ),
        ),
      ),
      ShowcaseExample(
        name: 'Disabled & Loading States',
        builder: (_) => SingleChildScrollView(
          child: MagicPagination(
            totalItems: 100,
            defaultPage: 3,
            disabled: true,
            showFirstLast: true,
            showTotalCount: true,
            onPageChange: (_) {},
          ),
        ),
      ),
      ShowcaseExample(
        name: 'Error & Edge Cases',
        builder: (_) => SingleChildScrollView(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: <Widget>[
              MagicPagination(
                totalItems: 0,
                pageSize: 10,
                showTotalCount: true,
                color: ColorIntent.error,
                onPageChange: (_) {},
              ),
              const SizedBox(height: 12),
              MagicPagination(
                totalItems: 5,
                pageSize: 10,
                showTotalCount: true,
                onPageChange: (_) {},
              ),
            ],
          ),
        ),
      ),
      ShowcaseExample(
        name: 'Custom Slots & Icons',
        builder: (_) => SingleChildScrollView(
          child: MagicPagination(
            totalItems: 240,
            defaultPage: 6,
            pageSize: 25,
            showFirstLast: true,
            showTotalCount: true,
            showPageSizeSelector: true,
            variant: MagicPaginationVariant.filled,
            shape: MagicPaginationShape.circular,
            color: ColorIntent.tertiary,
            onPageChange: (_) {},
          ),
        ),
      ),
      ShowcaseExample(
        name: 'Dark Theme Preview',
        builder: (_) => SingleChildScrollView(
          child: darkThemePreview(
            MagicPagination(
              totalItems: 120,
              defaultPage: 5,
              showFirstLast: true,
              showTotalCount: true,
              variant: MagicPaginationVariant.filled,
              shape: MagicPaginationShape.circular,
              onPageChange: (_) {},
            ),
          ),
        ),
      ),
    ],
  );
}

class _PaginationPlayground extends StatefulWidget {
  const _PaginationPlayground({
    required this.variant,
    required this.shape,
    required this.color,
    required this.size,
    required this.totalItems,
    required this.siblingCount,
    required this.boundaryCount,
    required this.showFirstLast,
    required this.showPageSizeSelector,
    required this.showTotalCount,
    required this.disabled,
  });

  final MagicPaginationVariant variant;
  final MagicPaginationShape shape;
  final ColorIntent color;
  final AtomicSize size;
  final int totalItems;
  final int siblingCount;
  final int boundaryCount;
  final bool showFirstLast;
  final bool showPageSizeSelector;
  final bool showTotalCount;
  final bool disabled;

  @override
  State<_PaginationPlayground> createState() => _PaginationPlaygroundState();
}

class _PaginationPlaygroundState extends State<_PaginationPlayground> {
  int _page = 1;
  int _pageSize = 10;

  @override
  Widget build(BuildContext context) {
    return Center(
      child: SingleChildScrollView(
        padding: const EdgeInsets.all(24),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: <Widget>[
            MagicPagination(
              page: _page,
              totalItems: widget.totalItems,
              pageSize: _pageSize,
              siblingCount: widget.siblingCount,
              boundaryCount: widget.boundaryCount,
              showFirstLast: widget.showFirstLast,
              showPageSizeSelector: widget.showPageSizeSelector,
              showTotalCount: widget.showTotalCount,
              variant: widget.variant,
              shape: widget.shape,
              color: widget.color,
              size: widget.size,
              disabled: widget.disabled,
              onPageChange: (next) => setState(() => _page = next),
              onPageSizeChange: (nextSize) => setState(() {
                _pageSize = nextSize;
                _page = 1;
              }),
            ),
            const SizedBox(height: 16),
            Text(
              'Active page: $_page | Page size: $_pageSize',
              style: Theme.of(context).textTheme.bodySmall,
            ),
          ],
        ),
      ),
    );
  }
}
