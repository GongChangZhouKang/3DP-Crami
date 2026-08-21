import type { Component } from 'vue';

export type FoundationShellArea = 'business' | 'admin';

export type FoundationShellNavigationItem = {
  id: string;
  label: string;
  keywords?: string;
  icon: Component;
  favoriteEnabled?: boolean;
  favorite?: boolean;
};

export type FoundationShellNavigationGroup = {
  id: string;
  label: string;
  icon: Component;
  directItem?: FoundationShellNavigationItem;
  items: ReadonlyArray<FoundationShellNavigationItem>;
};

export type FoundationShellTab = {
  id: string;
  label: string;
  closable?: boolean;
};
