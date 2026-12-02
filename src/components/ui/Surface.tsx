import React from 'react';
import {StyleSheet, View, ViewProps} from 'react-native';
import {useM3Colors} from '../../theme/M3PaletteContext';
import {isTV} from '../../lib/tv';
import LiquidGlassSurface from '../LiquidGlassSurface';

type SurfaceLevel = 'lowest' | 'low' | 'default' | 'high' | 'highest';

interface SurfaceProps extends ViewProps {
  level?: SurfaceLevel;
  outlined?: boolean;
}

const Surface = ({
  level = 'default',
  outlined = false,
  style,
  children,
  ...props
}: SurfaceProps) => {
  const colors = useM3Colors();
  const backgrounds: Record<SurfaceLevel, string> = {
    lowest: colors.surfaceContainerLowest,
    low: colors.surfaceContainerLow,
    default: colors.surfaceContainer,
    high: colors.surfaceContainerHigh,
    highest: colors.surfaceContainerHighest,
  };

  // TV keeps its lightweight Material surface. On phones, shared surfaces use
  // the same blurred, rim-lit, touch-reactive material as Vega's glass controls.
  if (isTV) {
    return (
      <View
        {...props}
        style={[
          {
            backgroundColor: backgrounds[level],
            borderRadius: 24,
            borderWidth: outlined ? 1 : 0,
            borderColor: outlined ? colors.outline : undefined,
          },
          style,
        ]}>
        {children}
      </View>
    );
  }

  return (
    <LiquidGlassSurface
      {...props}
      style={[
        {
          backgroundColor: 'rgba(255,255,255,0.055)',
          borderRadius: 28,
          borderWidth: outlined ? 1 : StyleSheet.hairlineWidth,
          borderColor: outlined
            ? 'rgba(255,255,255,0.28)'
            : 'rgba(255,255,255,0.16)',
        },
        style,
      ]}
      contentStyle={{
        minHeight: 0,
        flexDirection: 'column',
        alignItems: 'stretch',
        justifyContent: 'flex-start',
        paddingHorizontal: 0,
        paddingVertical: 0,
      }}>
      {children}
    </LiquidGlassSurface>
  );
};

export default Surface;
