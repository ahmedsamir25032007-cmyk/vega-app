import React, {ReactNode, useCallback, useState} from 'react';
import {
  Platform,
  requireNativeComponent,
  StyleProp,
  StyleSheet,
  View,
  ViewProps,
  ViewStyle,
} from 'react-native';
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import {BlurView} from 'expo-blur';
import LinearGradient from 'react-native-linear-gradient';

type GlassRefractionNativeProps = ViewProps & {
  touchX: number;
  touchY: number;
  active: boolean;
};

const NativeGlassRefraction =
  Platform.OS === 'android'
    ? requireNativeComponent<GlassRefractionNativeProps>('VegaGlassRefraction')
    : null;

interface LiquidGlassSurfaceProps extends Omit<ViewProps, 'style'> {
  children: ReactNode;
  selected?: boolean;
  /** Blur strength for different surface hierarchy levels (0–100). */
  blurIntensity?: number;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
}

/**
 * Shared Liquid Glass material for Vega.
 *
 * Android 13+ adds an AGSL optical lens from a one-shot backdrop snapshot.
 * All platforms retain the translucent body, moving specular highlight,
 * layered water rings and polished edge reflections.
 */
const LiquidGlassSurface = ({
  children,
  selected = false,
  blurIntensity = Platform.OS === 'android' ? 38 : 48,
  style,
  contentStyle,
  onTouchStart,
  onTouchMove,
  onTouchEnd,
  onTouchCancel,
  onLayout,
  ...viewProps
}: LiquidGlassSurfaceProps) => {
  const [nativeTouch, setNativeTouch] = useState({
    x: 0,
    y: 0,
    active: false,
  });
  const touchX = useSharedValue(0);
  const touchY = useSharedValue(0);
  const spotlightOpacity = useSharedValue(0);
  const waveSize = useSharedValue(0);
  const waveOpacity = useSharedValue(0);
  const secondSize = useSharedValue(0);
  const secondOpacity = useSharedValue(0);
  const waveRadius = useSharedValue(1);
  const surfaceWidth = useSharedValue(1);
  const surfaceHeight = useSharedValue(1);

  const readTouch = useCallback((event: any) => {
    const touch =
      event.nativeEvent?.changedTouches?.[0] ??
      event.nativeEvent?.touches?.[0] ??
      event.nativeEvent;
    return {
      x: Math.max(0, touch?.locationX ?? 0),
      y: Math.max(0, touch?.locationY ?? 0),
    };
  }, []);

  const handleTouchStart = useCallback((event: any) => {
    onTouchStart?.(event);
    const point = readTouch(event);
    touchX.value = point.x;
    touchY.value = point.y;
    setNativeTouch({...point, active: true});
    spotlightOpacity.value = withTiming(1, {duration: 130});

    waveRadius.value = Math.max(
      90,
      Math.hypot(surfaceWidth.value, surfaceHeight.value) * 0.72,
    );
    cancelAnimation(waveSize);
    cancelAnimation(waveOpacity);
    cancelAnimation(secondSize);
    cancelAnimation(secondOpacity);
    waveSize.value = 0.035;
    waveOpacity.value = 0.22;
    secondSize.value = 0.02;
    secondOpacity.value = 0.13;
    waveSize.value = withTiming(1, {duration: 720});
    waveOpacity.value = withTiming(0, {duration: 720});
    secondSize.value = withDelay(95, withTiming(1, {duration: 820}));
    secondOpacity.value = withDelay(95, withTiming(0, {duration: 820}));
  }, [
    onTouchStart,
    readTouch,
    secondOpacity,
    secondSize,
    spotlightOpacity,
    surfaceHeight,
    surfaceWidth,
    touchX,
    touchY,
    waveOpacity,
    waveRadius,
    waveSize,
  ]);

  const handleTouchMove = useCallback((event: any) => {
    onTouchMove?.(event);
    const point = readTouch(event);
    touchX.value = point.x;
    touchY.value = point.y;
    setNativeTouch(previous =>
      previous.active ? {...point, active: true} : previous,
    );
  }, [onTouchMove, readTouch, touchX, touchY]);

  const finishTouch = useCallback(() => {
    setNativeTouch(previous =>
      previous.active ? {...previous, active: false} : previous,
    );
    spotlightOpacity.value = withTiming(0, {duration: 380});
  }, [spotlightOpacity]);

  const handleTouchEnd = useCallback((event: any) => {
    onTouchEnd?.(event);
    finishTouch();
  }, [finishTouch, onTouchEnd]);

  const handleTouchCancel = useCallback((event: any) => {
    onTouchCancel?.(event);
    finishTouch();
  }, [finishTouch, onTouchCancel]);

  const handleLayout = useCallback((event: any) => {
    onLayout?.(event);
    surfaceWidth.value = event.nativeEvent.layout.width;
    surfaceHeight.value = event.nativeEvent.layout.height;
  }, [onLayout, surfaceHeight, surfaceWidth]);

  const firstWaveStyle = useAnimatedStyle(() => ({
    left: touchX.value - waveRadius.value,
    top: touchY.value - waveRadius.value,
    width: waveRadius.value * 2,
    height: waveRadius.value * 2,
    opacity: waveOpacity.value,
    transform: [{scale: waveSize.value}],
  }));
  const secondWaveStyle = useAnimatedStyle(() => ({
    left: touchX.value - waveRadius.value,
    top: touchY.value - waveRadius.value,
    width: waveRadius.value * 2,
    height: waveRadius.value * 2,
    opacity: secondOpacity.value,
    transform: [{scale: secondSize.value}],
  }));
  const spotlightStyle = useAnimatedStyle(() => ({
    left: touchX.value - 118,
    top: touchY.value - 118,
    opacity: spotlightOpacity.value,
    transform: [{scale: 0.82 + spotlightOpacity.value * 0.18}],
  }));

  return (
    <View
      {...viewProps}
      style={[
        styles.surface,
        selected ? styles.selected : styles.idle,
        style,
      ]}
      renderToHardwareTextureAndroid={Platform.OS === 'android'}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={handleTouchCancel}
      onLayout={handleLayout}>
      <BlurView
        pointerEvents="none"
        tint="dark"
        intensity={Math.max(0, Math.min(100, blurIntensity))}
        blurMethod={Platform.OS === 'android' ? 'dimezisBlurView' : undefined}
        style={StyleSheet.absoluteFill}
      />
      <LinearGradient
        pointerEvents="none"
        colors={
          selected
            ? [
                'rgba(255,255,255,0.21)',
                'rgba(255,30,66,0.075)',
                'rgba(255,255,255,0.018)',
              ]
            : [
                'rgba(255,255,255,0.19)',
                'rgba(255,255,255,0.055)',
                'rgba(255,255,255,0.022)',
              ]
        }
        locations={[0, 0.42, 1]}
        start={{x: 0.12, y: 0}}
        end={{x: 0.88, y: 1}}
        style={StyleSheet.absoluteFill}
      />
      <LinearGradient
        pointerEvents="none"
        colors={[
          'rgba(255,255,255,0.13)',
          'rgba(255,255,255,0.018)',
          'rgba(255,30,66,0.025)',
          'rgba(0,0,0,0.035)',
        ]}
        locations={[0, 0.34, 0.78, 1]}
        start={{x: 0.5, y: 0}}
        end={{x: 0.5, y: 1}}
        style={StyleSheet.absoluteFill}
      />
      {NativeGlassRefraction ? (
        <NativeGlassRefraction
          pointerEvents="none"
          style={StyleSheet.absoluteFill}
          touchX={nativeTouch.x}
          touchY={nativeTouch.y}
          active={nativeTouch.active}
        />
      ) : null}
      <Animated.View
        pointerEvents="none"
        style={[styles.specularHighlight, spotlightStyle]}>
        <LinearGradient
          pointerEvents="none"
          colors={[
            'rgba(255,255,255,0.23)',
            'rgba(255,255,255,0.075)',
            'rgba(255,255,255,0.005)',
          ]}
          locations={[0, 0.42, 1]}
          start={{x: 0.2, y: 0.12}}
          end={{x: 0.82, y: 0.9}}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <Animated.View
          pointerEvents="none"
          style={[styles.waterWave, firstWaveStyle]}
        />
        <Animated.View
          pointerEvents="none"
          style={[styles.waterWave, styles.waterWaveSecond, secondWaveStyle]}
        />
      </View>
      <View pointerEvents="none" style={styles.topRim} />
      <View pointerEvents="none" style={styles.bottomRim} />
      <View style={[styles.content, contentStyle]}>{children}</View>
    </View>
  );
};

const styles = StyleSheet.create({
  surface: {
    position: 'relative',
    overflow: 'hidden',
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
  },
  idle: {
    borderColor: 'rgba(255,255,255,0.19)',
    backgroundColor: 'rgba(255,255,255,0.065)',
  },
  selected: {
    borderColor: 'rgba(255,74,101,0.78)',
    backgroundColor: 'rgba(255,30,66,0.15)',
    shadowColor: '#FF1E42',
    shadowOpacity: 0.22,
    shadowRadius: 14,
    shadowOffset: {width: 0, height: 3},
    elevation: 5,
  },
  specularHighlight: {
    position: 'absolute',
    width: 236,
    height: 236,
    borderRadius: 118,
    overflow: 'hidden',
  },
  content: {
    zIndex: 2,
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 13,
  },
  waterWave: {
    position: 'absolute',
    borderRadius: 999,
    borderWidth: 1.25,
    borderColor: 'rgba(235,248,255,0.82)',
    backgroundColor: 'rgba(215,238,255,0.05)',
    shadowColor: '#D8F4FF',
    shadowOpacity: 0.55,
    shadowRadius: 9,
    shadowOffset: {width: 0, height: 0},
    elevation: 2,
  },
  waterWaveSecond: {
    borderWidth: 0.8,
    borderColor: 'rgba(255,255,255,0.48)',
    backgroundColor: 'rgba(255,255,255,0.02)',
    shadowOpacity: 0.28,
    shadowRadius: 5,
  },
  topRim: {
    position: 'absolute',
    top: 0,
    left: 10,
    right: 10,
    height: StyleSheet.hairlineWidth,
    backgroundColor: 'rgba(255,255,255,0.62)',
    opacity: 0.78,
    zIndex: 1,
  },
  bottomRim: {
    position: 'absolute',
    bottom: 0,
    left: 14,
    right: 14,
    height: StyleSheet.hairlineWidth,
    backgroundColor: 'rgba(255,255,255,0.17)',
    zIndex: 1,
  },
});

export default LiquidGlassSurface;
