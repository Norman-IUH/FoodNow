import { defaultConfig } from '@tamagui/config/v6';
import { createTamagui } from 'tamagui';

export const colors = {
  cream: '#FFF8EF', white: '#FFFFFF', ink: '#172C37', muted: '#51616A',
  orange: '#B84016', peach: '#FFDDCA', line: '#E9DBCF', green: '#225B44',
} as const;
export const config = createTamagui(defaultConfig);
