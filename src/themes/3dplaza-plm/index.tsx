/**
 * @name 3DPLAZA 工业软件设计系统
 */
import React from 'react';
import VueFoundationBridge from '../../common/VueFoundationBridge';
import './style.css';
import './assets/showroom.css';

const showroomAssetUrl = new URL('./assets/showroom.js', import.meta.url).href;

export default function ThreeDPlazaTheme() {
  return React.createElement(VueFoundationBridge, {
    assetUrl: showroomAssetUrl,
    defaultPage: 'design-color',
    className: 'vue-foundation-mount dmb-page',
  });
}
