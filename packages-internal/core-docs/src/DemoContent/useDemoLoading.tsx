import * as React from 'react';
import type { ContentLoadingProps } from '@mui/internal-docs-infra/CodeHighlighter/types';
import type { UseCodeFallbackResult } from '@mui/internal-docs-infra/CodeHighlighter';
import { useUrlHashState } from '@mui/internal-docs-infra/useUrlHashState';
import { CodeSource } from './CodeSource';
import { DemoFileTabBarSkeleton } from './DemoContainer';
import type { DemoContainerProps } from './DemoContainer';
import { DemoToolbar, useToolbarKeyboard } from './DemoToolbar';
import { useReplayToolbarClick } from './toolbarHandoff';
import { useTranslate } from '../i18n';
import type { DemoOptions } from './DemoContent';
import { demoAnchorId, fileSourceAnchorIds } from './sourceAnchors';
import { resolveDemoSourceView } from './DemoContent.helpers';

export type DemoContentLoadingProps = ContentLoadingProps<DemoOptions>;

const noop = () => {};
const noopAsync = async () => {};

export function useDemoLoading(
  props: DemoContentLoadingProps,
  fallback: UseCodeFallbackResult,
): DemoContainerProps {
  const {
    code: fallbackCode,
    focusedLines = 0,
    collapsible = false,
    expanded: fallbackExpanded,
    setExpanded: setFallbackExpanded,
  } = fallback;
  const {
    hideToolbar,
    initialExpanded,
    component,
    fileNames,
    bg,
    maxWidth,
    height,
    isolated,
    iframe,
    name,
    slug,
    anchorId: anchorIdOption,
    hideEditButton,
  } = props;
  const t = useTranslate();

  const previewStyle = React.useMemo(
    () => (maxWidth == null && height == null ? undefined : { maxWidth, height }),
    [maxWidth, height],
  );
  const themeName = name ?? slug ?? 'demo';
  const resolvedBg = bg ?? (iframe ? true : undefined);

  const rootFileName = fileNames?.[0];

  const sourceAnchorIds = React.useMemo(
    () => (rootFileName ? fileSourceAnchorIds([rootFileName]) : undefined),
    [rootFileName],
  );

  const [hash] = useUrlHashState();
  const hashExpanded = hash != null && sourceAnchorIds?.includes(hash) === true;
  const expanded = initialExpanded === true || fallbackExpanded === true || hashExpanded;

  // A deferred load starts only through `setExpanded`; without this a deep
  // link shows "Hide code" with no source.
  React.useEffect(() => {
    if (!hashExpanded || fallbackExpanded === true) {
      return;
    }

    setFallbackExpanded?.(true);
  }, [hashExpanded, fallbackExpanded, setFallbackExpanded]);

  const toolbarBusy = setFallbackExpanded ? 'interactive' : 'inert';

  const {
    toolbarRef,
    handleKeyDown: handleToolbarKeyDown,
    handleFocus: handleToolbarFocus,
  } = useToolbarKeyboard();

  useReplayToolbarClick(toolbarRef, toolbarBusy === 'interactive' ? 'replay' : 'ignore');

  const handleToggleExpand = React.useCallback(() => {
    setFallbackExpanded?.(!expanded);
  }, [setFallbackExpanded, expanded]);
  const { sourceVisible, hasSourceFocus } = resolveDemoSourceView({
    expanded,
    focusedLines,
    collapsible,
    hasFocusProjection: collapsible,
  });

  const anchorId = anchorIdOption === undefined ? demoAnchorId(rootFileName) : anchorIdOption;
  const demoSourceId = `demo-source-${anchorId ?? slug ?? name ?? 'demo'}`;

  const fileCount = fileNames?.length ?? 0;

  return React.useMemo(() => {
    if (hideToolbar === true) {
      return {
        anchorId,
        preview: component,
        isolated,
        iframe,
        name: themeName,
        bg: resolvedBg,
        hideToolbar: true,
        previewStyle,
      };
    }

    const showCodeLabel = hasSourceFocus
      ? t(expanded ? 'hideFullSource' : 'showFullSource')
      : t(expanded ? 'hideSource' : 'showSource');
    const toolbar = (
      <DemoToolbar
        gaLabel={slug ?? name ?? ''}
        demoSourceId={demoSourceId}
        expanded={expanded}
        onToggleExpand={handleToggleExpand}
        toggleRef={null}
        showCodeLabel={showCodeLabel}
        hasJsTransform={false}
        isJsSelected={false}
        onLanguageClick={noop}
        variants={[]}
        selectedVariant=""
        onSelectVariant={noop}
        openMuiChat={noopAsync}
        hideEditButton={hideEditButton}
        onOpenStackBlitz={noop}
        onOpenCodeSandbox={noop}
        onCopySource={noopAsync}
        onResetFocus={noop}
        onReset={noop}
        tsSourceAnchor={rootFileName}
      />
    );

    const tabs = expanded && fileCount > 1 ? <DemoFileTabBarSkeleton aria-hidden /> : null;

    const code = fallbackCode ? (
      <CodeSource expanded={expanded}>
        <pre>{fallbackCode}</pre>
      </CodeSource>
    ) : null;

    return {
      anchorId,
      preview: component,
      isolated,
      iframe,
      name: themeName,
      bg: resolvedBg,
      hideToolbar,
      previewStyle,
      toolbar,
      toolbarLabel: t('demoToolbarLabel'),
      toolbarBusy,
      ...(toolbarBusy === 'interactive'
        ? {
            toolbarRef,
            onToolbarKeyDown: handleToolbarKeyDown,
            onToolbarFocus: handleToolbarFocus,
          }
        : undefined),
      expanded,
      sourceVisible,
      tabs,
      code,
      codeId: demoSourceId,
      sourceAnchorIds,
    };
  }, [
    hideToolbar,
    toolbarBusy,
    toolbarRef,
    handleToolbarKeyDown,
    handleToolbarFocus,
    handleToggleExpand,
    anchorId,
    component,
    isolated,
    iframe,
    themeName,
    resolvedBg,
    previewStyle,
    hasSourceFocus,
    t,
    expanded,
    slug,
    name,
    demoSourceId,
    hideEditButton,
    rootFileName,
    fileCount,
    fallbackCode,
    sourceVisible,
    sourceAnchorIds,
  ]);
}
