import React from 'react';
import { render, screen } from '@testing-library/react';

import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';

describe('Tabs', () => {
  it('renders with defaultValue and shows active tab content', () => {
    render(
      <Tabs defaultValue="tab1">
        <TabsList>
          <TabsTrigger value="tab1">Tab 1</TabsTrigger>
          <TabsTrigger value="tab2">Tab 2</TabsTrigger>
        </TabsList>
        <TabsContent value="tab1">Content for tab 1</TabsContent>
        <TabsContent value="tab2">Content for tab 2</TabsContent>
      </Tabs>,
    );
    expect(screen.getByText('Tab 1')).toBeInTheDocument();
    expect(screen.getByText('Tab 2')).toBeInTheDocument();
    expect(screen.getByText('Content for tab 1')).toBeInTheDocument();
  });

  it('renders TabsTrigger elements', () => {
    render(
      <Tabs defaultValue="first">
        <TabsList>
          <TabsTrigger value="first">First</TabsTrigger>
          <TabsTrigger value="second">Second</TabsTrigger>
          <TabsTrigger value="third">Third</TabsTrigger>
        </TabsList>
        <TabsContent value="first">First content</TabsContent>
        <TabsContent value="second">Second content</TabsContent>
        <TabsContent value="third">Third content</TabsContent>
      </Tabs>,
    );
    expect(screen.getByText('First')).toBeInTheDocument();
    expect(screen.getByText('Second')).toBeInTheDocument();
    expect(screen.getByText('Third')).toBeInTheDocument();
  });

  it('renders TabsList with children', () => {
    render(
      <Tabs defaultValue="a">
        <TabsList data-testid="tabs-list">
          <TabsTrigger value="a">A</TabsTrigger>
        </TabsList>
        <TabsContent value="a">Content A</TabsContent>
      </Tabs>,
    );
    expect(screen.getByTestId('tabs-list')).toBeInTheDocument();
  });
});

describe('Exported components', () => {
  it('exports Tabs', () => {
    expect(Tabs).toBeDefined();
  });

  it('exports TabsList', () => {
    expect(TabsList).toBeDefined();
  });

  it('exports TabsTrigger', () => {
    expect(TabsTrigger).toBeDefined();
  });

  it('exports TabsContent', () => {
    expect(TabsContent).toBeDefined();
  });
});
