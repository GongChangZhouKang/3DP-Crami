/**
 * @name 3DPlaza Core UI 设计规范
 */

import './style.css';
import React from 'react';
import { DesignMdBatchShowcase, type BatchShowcaseConfig } from '../../common/DesignMdBatchShowcase';
import themeData from './theme.json';
import previewAsset from './assets/source-preview.png?url';

type ThemeDisplayData = Omit<BatchShowcaseConfig, 'previewImages'>;

const display = themeData.display as ThemeDisplayData;

const config: BatchShowcaseConfig = {
  ...display,
  source: themeData.source,
  previewImages: [{ type: 'source-preview', url: previewAsset }],
};

const Component: React.FC = () => <DesignMdBatchShowcase config={config} />;

export default Component;
