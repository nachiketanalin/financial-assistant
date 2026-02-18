// Global style guide for the app
export const colors = {
  primary: '#FF4D4F', // Accent red
  secondary: '#27AE60', // Accent green
  black: '#222',
  white: '#fff',
  grayLight: '#F5F6FA',
  gray: '#BFBFBF',
  grayDark: '#888',
  card: '#fff',
  border: '#eee',
};

export const font = {
  regular: 'System',
  bold: 'System', // Use fontWeight: 'bold' for bold
};

export const globalShadows = {
  card: {
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
}; 