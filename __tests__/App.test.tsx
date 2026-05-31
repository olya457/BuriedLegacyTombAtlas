import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import App from '../App';

jest.mock('../src/navigation/AppNavigator', () => {
  return function MockAppNavigator() {
    const mockReact = require('react');
    const {View} = require('react-native');
    return mockReact.createElement(View, {testID: 'app-navigator'});
  };
});

test('renders correctly', async () => {
  await ReactTestRenderer.act(() => {
    ReactTestRenderer.create(<App />);
  });
});
