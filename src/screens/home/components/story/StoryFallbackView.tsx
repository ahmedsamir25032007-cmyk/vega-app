import React from 'react';
import { View } from 'react-native';
import { BlurView } from 'expo-blur';
import { isTV } from '../../../../lib/tv/constants';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Host, LoadingIndicator } from '@expo/ui/jetpack-compose';
import { size as indicatorSize } from '@expo/ui/jetpack-compose/modifiers';
import AppText from '../../../../components/ui/Text';
import { TVFocusable } from '../../../../components/tv';
import type { MaterialColors } from '../../../../theme/colors';

interface StoryFallbackViewProps {
  isFetching: boolean;
  error: unknown;
  colors: MaterialColors;
  hostTheme: any;
  refetch: () => void;
}

export const StoryFallbackView: React.FC<StoryFallbackViewProps> = ({
  isFetching,
  error,
  colors,
  hostTheme,
  refetch,
}) => {
  return (
    <View
      style={{
        alignItems: 'center',
        flex: 1,
        justifyContent: 'center',
        padding: 28,
      }}>
      {isFetching ? (
        <Host matchContents {...hostTheme}>
          <LoadingIndicator
            color={colors.primary}
            modifiers={[indicatorSize(56, 56)]}
          />
        </Host>
      ) : (
        <>
          <View style={{ alignItems: 'center', backgroundColor: isTV ? 'transparent' : 'rgba(18,20,28,0.62)', borderColor: isTV ? 'transparent' : 'rgba(255,255,255,0.16)', borderRadius: 24, borderWidth: isTV ? 0 : 1, maxWidth: 420, overflow: 'hidden', padding: 24, width: '100%' }}>
          {!isTV ? <BlurView pointerEvents="none" tint="dark" intensity={28} style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 }} /> : null}
          <MaterialCommunityIcons
            name="book-alert-outline"
            size={54}
            color={colors.error}
          />
          <AppText
            role="titleLargeEmphasized"
            style={{
              color: colors.onSurface,
              marginTop: 18,
              textAlign: 'center',
            }}>
            Story unavailable
          </AppText>
          <AppText
            role="bodyMedium"
            style={{
              color: colors.onSurfaceVariant,
              marginTop: 8,
              textAlign: 'center',
            }}>
            {error instanceof Error
              ? error.message
              : 'TMDB metadata could not be loaded.'}
          </AppText>
          <TVFocusable
            onPress={() => refetch()}
            borderRadius={24}
            style={{
              backgroundColor: colors.primary,
              borderRadius: 24,
              marginTop: 22,
              paddingHorizontal: 22,
              paddingVertical: 12,
            }}>
            <AppText
              role="labelLargeEmphasized"
              style={{ color: colors.onPrimary }}>
              Try again
            </AppText>
          </TVFocusable>
          </View>
        </>
      )}
    </View>
  );
};

export default StoryFallbackView;
