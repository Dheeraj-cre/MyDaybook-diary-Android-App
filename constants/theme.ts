// Light Theme - Calm, warm, paper-like diary aesthetic
export const lightTheme = {
  // Base colors
  background: '#F8F7F4',           // Warm off-white (like aged paper)
  backgroundSecondary: '#FFFFFF',   // Pure white for cards
  text: '#1A1A1A',                 // Deep charcoal (better contrast)
  textSecondary: '#5A5A5A',        // Medium gray for subtitles
  textTertiary: '#8A8A8A',         // Light gray for hints

  // Surface colors
  card: '#FFFFFF',                 // White cards
  cardElevated: '#FFFFFF',         // Elevated cards (same in light)
  border: '#E5E5E5',               // Subtle borders
  borderFocus: '#6B4EFF',          // Focused border (primary)
  divider: '#F0F0F0',              // Section dividers

  // Primary & Accent
  primary: '#6B4EFF',              // Vibrant purple
  primaryLight: '#8F7CFF',         // Lighter purple for hover
  primaryDark: '#5239CC',          // Darker purple for pressed

  // Semantic colors
  success: '#34C759',              // Green
  warning: '#FF9500',              // Orange
  error: '#FF3B30',                // Red
  info: '#007AFF',                 // Blue

  // Input states
  inputBackground: '#FAFAFA',      // Very light gray
  inputBorder: '#E0E0E0',          // Light border
  inputPlaceholder: '#A0A0A0',     // Placeholder text

  // Shadow (for elevation)
  shadowColor: '#000000',
  shadowLight: 'rgba(0, 0, 0, 0.04)',
  shadowMedium: 'rgba(0, 0, 0, 0.08)',
  shadowHeavy: 'rgba(0, 0, 0, 0.12)',

  // Overlay
  overlay: 'rgba(0, 0, 0, 0.3)',   // For modals
  backdrop: 'rgba(0, 0, 0, 0.5)',  // For bottom sheets

  // Status bar
  statusBar: 'dark-content',

  // Special surfaces
  headerBackground: '#FFFFFF',
  tabBarBackground: '#FFFFFF',
  modalBackground: '#FFFFFF',
};

// Dark Theme - Modern, comfortable, easy on eyes
export const darkTheme = {
  // Base colors
  background: '#0F0F0F',           // Deep black (OLED friendly)
  backgroundSecondary: '#1A1A1A',  // Slightly lighter for depth
  text: '#F5F5F5',                 // Off-white (reduces eye strain)
  textSecondary: '#B0B0B0',        // Medium gray for subtitles
  textTertiary: '#707070',         // Darker gray for hints

  // Surface colors
  card: '#1E1E1E',                 // Dark gray cards
  cardElevated: '#252525',         // Slightly lighter for elevation
  border: '#2A2A2A',               // Subtle borders
  borderFocus: '#8F7CFF',          // Focused border (lighter primary)
  divider: '#242424',              // Section dividers

  // Primary & Accent
  primary: '#8F7CFF',              // Lighter purple (better contrast)
  primaryLight: '#A89FFF',         // Even lighter for hover
  primaryDark: '#7A66E6',          // Darker for pressed

  // Semantic colors
  success: '#32D74B',              // Brighter green
  warning: '#FFB340',              // Softer orange
  error: '#FF453A',                // Softer red
  info: '#0A84FF',                 // Brighter blue

  // Input states
  inputBackground: '#1A1A1A',      // Dark input background
  inputBorder: '#2F2F2F',          // Darker border
  inputPlaceholder: '#606060',     // Dimmed placeholder

  // Shadow (for elevation in dark mode)
  shadowColor: '#000000',
  shadowLight: 'rgba(0, 0, 0, 0.2)',
  shadowMedium: 'rgba(0, 0, 0, 0.4)',
  shadowHeavy: 'rgba(0, 0, 0, 0.6)',

  // Overlay
  overlay: 'rgba(0, 0, 0, 0.6)',   // Darker for modals
  backdrop: 'rgba(0, 0, 0, 0.8)',  // Darker for bottom sheets

  // Status bar
  statusBar: 'light-content',

  // Special surfaces
  headerBackground: '#1A1A1A',
  tabBarBackground: '#1A1A1A',
  modalBackground: '#1E1E1E',
};

// Shared design tokens (theme-independent)
export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
};

export const borderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  round: 999,
};

export const fontSize = {
  xs: 11,
  sm: 13,
  md: 15,
  lg: 17,
  xl: 20,
  xxl: 24,
  xxxl: 28,
  display: 32,
};

export const fontWeight = {
  regular: '400',
  medium: '500',
  semibold: '600',
  bold: '700',
};

export const shadows = {
  light: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 2,
    elevation: 1,
  },
  medium: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  heavy: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 4,
  },
};