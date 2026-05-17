import { useWindowDimensions } from "react-native";

export function useResponsive() {
  const { width, height } = useWindowDimensions();
  return {
    width,
    height,
    isSmallScreen: width < 360,
    isMediumScreen: width >= 360 && width < 414,
    isLargeScreen: width >= 414,
  };
}
