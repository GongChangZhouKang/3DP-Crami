/**
 * @name 3DPlaza 可复用原型基座
 */
import React from 'react';
import VueFoundationBridge from '../../common/VueFoundationBridge';
import './style.css';
import './assets/showroom.css';

const foundationAssetUrl = new URL('./assets/showroom.js', import.meta.url).href;

export default function ThreeDPlazaPrototypeFoundation() {
  return React.createElement(VueFoundationBridge, {
    assetUrl: foundationAssetUrl,
    className: 'vue-foundation-mount',
  });
}
