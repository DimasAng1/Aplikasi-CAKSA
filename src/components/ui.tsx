import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import Svg, { Circle, Ellipse, Path, Rect } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fonts, type Palette } from '../theme';
import type { Difficulty, TabKey } from '../types';

export function AppText({
  children,
  style,
  weight = 'regular',
  color,
  numberOfLines,
  adjustsFontSizeToFit,
}: {
  children: React.ReactNode;
  style?: StyleProp<TextStyle>;
  weight?: keyof typeof fonts;
  color?: string;
  numberOfLines?: number;
  adjustsFontSizeToFit?: boolean;
}) {
  return (
    <Text
      numberOfLines={numberOfLines}
      adjustsFontSizeToFit={adjustsFontSizeToFit}
      minimumFontScale={adjustsFontSizeToFit ? 0.72 : undefined}
      style={[{ fontFamily: fonts[weight], color }, style]}>
      {children}
    </Text>
  );
}

export function Card({
  children,
  style,
  colors,
  onPress,
  accessibilityLabel,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  colors: Palette;
  onPress?: () => void;
  accessibilityLabel?: string;
}) {
  const content = (
    <View
      style={[
        styles.card,
        { backgroundColor: colors.surface, borderColor: colors.line },
        style,
      ]}>
      {children}
    </View>
  );
  if (!onPress) return content;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={({ pressed }) => ({ opacity: pressed ? 0.86 : 1, transform: [{ scale: pressed ? 0.995 : 1 }] })}>
      {content}
    </Pressable>
  );
}

export function PrimaryButton({
  title,
  onPress,
  colors,
  disabled,
  variant = 'primary',
  style,
}: {
  title: string;
  onPress?: () => void;
  colors: Palette;
  disabled?: boolean;
  variant?: 'primary' | 'ghost' | 'coral' | 'light' | 'white';
  style?: StyleProp<ViewStyle>;
}) {
  const bg = disabled
    ? colors.surface2
    : variant === 'ghost'
      ? colors.surface
      : variant === 'coral'
        ? colors.coral
        : variant === 'light' || variant === 'white'
          ? '#ffffff'
          : colors.primary;
  const fg = disabled ? colors.muted : variant === 'ghost' || variant === 'white' ? colors.primaryDark : variant === 'light' ? '#5b3fd4' : '#fff';
  const shadow = disabled ? colors.line : variant === 'ghost' ? colors.line : variant === 'coral' ? colors.coralDark : variant === 'light' ? '#d9d2f5' : variant === 'white' ? 'rgba(0,0,0,0.22)' : colors.primaryDark;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: bg,
          borderColor: variant === 'ghost' ? colors.line : 'transparent',
          borderWidth: variant === 'ghost' ? 2 : 0,
          shadowColor: shadow,
          transform: [{ translateY: pressed && !disabled ? 3 : 0 }],
        },
        style,
      ]}>
      <AppText weight="extraBold" color={fg} style={styles.buttonText}>
        {title}
      </AppText>
    </Pressable>
  );
}

export function SectionTitle({
  title,
  right,
  colors,
}: {
  title: string;
  right?: string;
  colors: Palette;
}) {
  return (
    <View style={styles.sectionTitle}>
      <AppText weight="extraBold" color={colors.ink} style={styles.sectionTitleText}>
        {title}
      </AppText>
      {right ? (
        <AppText weight="bold" color={colors.primaryDark} style={styles.sectionRight}>
          {right}
        </AppText>
      ) : null}
    </View>
  );
}

export function FlameIcon({ size = 26, muted = false }: { size?: number; muted?: boolean }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" accessibilityLabel="Api streak">
      <Path
        fill={muted ? '#9ca3af' : '#f97316'}
        d="M13.5.67s.74 2.65.74 4.8c0 2.06-1.35 3.73-3.41 3.73-2.07 0-3.63-1.67-3.63-3.73l.03-.36C5.21 7.51 4 10.62 4 14c0 4.42 3.58 8 8 8s8-3.58 8-8C20 8.61 17.41 3.8 13.5.67z"
      />
      <Path
        fill={muted ? '#d1d5db' : '#fbbf24'}
        d="M12 21.4c-2.3 0-4.1-1.8-4.1-4 0-1.6.9-2.8 1.8-4 .7-1 1.5-2 1.9-3.3 1.7 1.4 4.5 4.1 4.5 7.3 0 2.2-1.8 4-4.1 4z"
      />
    </Svg>
  );
}

export function CalendarSparkleIcon({
  size = 28,
  color = '#fff',
  sparkle = '#ffc53d',
}: {
  size?: number;
  color?: string;
  sparkle?: string;
}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" accessibilityLabel="Kalender berkilau">
      <Rect x="3" y="5" width="15.5" height="15" rx="3" fill="none" stroke={color} strokeWidth="2.1" />
      <Path d="M3 9.6h15.5M7.2 3v4M14.3 3v4" fill="none" stroke={color} strokeWidth="2.1" strokeLinecap="round" />
      <Circle cx="6.8" cy="13" r="1.15" fill={color} />
      <Circle cx="10.7" cy="13" r="1.15" fill={color} />
      <Circle cx="14.6" cy="13" r="1.15" fill={color} />
      <Circle cx="6.8" cy="16.7" r="1.15" fill={color} />
      <Circle cx="10.7" cy="16.7" r="1.15" fill={color} />
      <Path
        fill={sparkle}
        d="M19.3 14.8c.6 2.2 1.6 3.2 3.8 3.8-2.2.6-3.2 1.6-3.8 3.8-.6-2.2-1.6-3.2-3.8-3.8 2.2-.6 3.2-1.6 3.8-3.8z"
      />
    </Svg>
  );
}

export function Mascot({ size = 110 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 120 120" accessibilityLabel="Maskot CAKSA">
      <Path d="M60 14c3-7 10-11 17-10-2 6-6 10-11 12z" fill="#ffc53d" />
      <Path d="M52 16C50 8 55 2 61 0c1 6-1 11-4 15z" fill="#ff7a59" />
      <Ellipse cx="58" cy="66" rx="36" ry="42" fill="#12b58c" />
      <Ellipse cx="58" cy="80" rx="21" ry="26" fill="#d9f6ea" />
      <Path d="M26 58c-9 12-9 28-2 40 8-4 13-12 14-22-4-7-8-13-12-18z" fill="#0a7d5f" />
      <Path d="M90 58c9 12 9 28 2 40-8-4-13-12-14-22 4-7 8-13 12-18z" fill="#0a7d5f" />
      <Circle cx="45" cy="48" r="6.5" fill="#12312b" />
      <Circle cx="73" cy="48" r="6.5" fill="#12312b" />
      <Circle cx="47.2" cy="45.8" r="2.2" fill="#fff" />
      <Circle cx="75.2" cy="45.8" r="2.2" fill="#fff" />
      <Path d="M50 58h18l-9 11z" fill="#ff7a59" />
      <Circle cx="35" cy="60" r="6" fill="#ffb59d" opacity="0.8" />
      <Circle cx="83" cy="60" r="6" fill="#ffb59d" opacity="0.8" />
      <Path d="M48 108h9M63 108h9" stroke="#f59e0b" strokeWidth="4" strokeLinecap="round" />
    </Svg>
  );
}

export function FlagUK({ width = 30 }: { width?: number }) {
  const height = Math.round(width * 0.72);
  return (
    <View style={{ width, height, borderRadius: 6, overflow: 'hidden' }}>
      <Svg width={width} height={height} viewBox="0 0 60 43">
        <Rect width="60" height="43" fill="#1a3a7c" />
        <Path d="M0 0l60 43M60 0L0 43" stroke="#fff" strokeWidth="8" />
        <Path d="M0 0l60 43M60 0L0 43" stroke="#c8102e" strokeWidth="3.4" />
        <Path d="M30 0v43M0 21.5h60" stroke="#fff" strokeWidth="13" />
        <Path d="M30 0v43M0 21.5h60" stroke="#c8102e" strokeWidth="7.6" />
      </Svg>
    </View>
  );
}

export function ProgressRing({
  value,
  total,
  colors,
}: {
  value: number;
  total: number;
  colors: Palette;
}) {
  const radius = 35;
  const circumference = 2 * Math.PI * radius;
  const ratio = Math.min(1, Math.max(0, value / total));
  return (
    <View style={styles.ringWrap} accessibilityLabel={`${value} dari ${total} XP`}>
      <Svg width={82} height={82} viewBox="0 0 82 82" style={{ transform: [{ rotate: '-90deg' }] }}>
        <Circle cx="41" cy="41" r={radius} fill="none" stroke="rgba(255,255,255,0.28)" strokeWidth="8" />
        <Circle
          cx="41"
          cy="41"
          r={radius}
          fill="none"
          stroke={colors.yellow}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={`${circumference}`}
          strokeDashoffset={circumference * (1 - ratio)}
        />
      </Svg>
      <View style={styles.ringText}>
        <AppText weight="extraBold" color="#fff" style={styles.ringValue}>
          {value}
        </AppText>
        <AppText weight="bold" color="rgba(255,255,255,0.88)" style={styles.ringSub}>
          dari {total} XP
        </AppText>
      </View>
    </View>
  );
}

const tierColors: Record<Difficulty, { bg: string; fg: string }> = {
  Mudah: { bg: '#d3f2e4', fg: '#0a7d5f' },
  Sedang: { bg: '#e0f4fa', fg: '#0b84a0' },
  Sulit: { bg: '#efe7fd', fg: '#6d28d9' },
  Bicara: { bg: '#ffe9e2', fg: '#c2410c' },
};

const tierColorsDark: Record<Difficulty, { bg: string; fg: string }> = {
  Mudah: { bg: '#173d30', fg: '#5eead4' },
  Sedang: { bg: '#12333d', fg: '#7dd3e8' },
  Sulit: { bg: '#2c1e4d', fg: '#c4b5fd' },
  Bicara: { bg: '#3d2115', fg: '#fdba74' },
};

export function TierChip({
  difficulty,
  label,
  colors,
}: {
  difficulty: Difficulty;
  label?: string;
  colors?: Palette;
}) {
  const dark = colors !== undefined && colors.bg === '#0e1a17';
  const c = (dark ? tierColorsDark : tierColors)[difficulty];
  return (
    <View style={[styles.tierChip, { backgroundColor: c.bg }]}>
      <AppText weight="extraBold" color={c.fg} style={styles.tierText}>
        {label ?? difficulty}
      </AppText>
    </View>
  );
}

export function SheetModal({
  visible,
  onClose,
  colors,
  children,
}: {
  visible: boolean;
  onClose: () => void;
  colors: Palette;
  children: React.ReactNode;
}) {
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.sheetDim} onPress={onClose} accessibilityLabel="Tutup rincian" />
      <View
        style={[
          styles.sheet,
          { backgroundColor: colors.surface, paddingBottom: Math.max(28, insets.bottom + 16) },
        ]}>
        <View style={[styles.grab, { backgroundColor: colors.line }]} />
        {children}
      </View>
    </Modal>
  );
}

export function BottomNav({
  tab,
  setTab,
  colors,
  currentDay,
  cardBadge,
  bottomInset,
}: {
  tab: TabKey;
  setTab: (tab: TabKey) => void;
  colors: Palette;
  currentDay: number;
  cardBadge: number;
  bottomInset: number;
}) {
  const items: { key: TabKey; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
    { key: 'home', label: 'Beranda', icon: 'home-outline' },
    { key: 'cards', label: 'Kartu Kata', icon: 'copy-outline' },
    { key: 'journey', label: '', icon: 'calendar-outline' },
    { key: 'progress', label: 'Progres', icon: 'bar-chart-outline' },
    { key: 'profile', label: 'Profil', icon: 'person-outline' },
  ];

  return (
    <View
      style={[
        styles.bottomNav,
        {
          backgroundColor: colors.navBg,
          borderTopColor: colors.line,
          paddingBottom: Math.max(10, bottomInset),
        },
      ]}>
      {items.map((item) => {
        const active = tab === item.key;
        if (item.key === 'journey') {
          return (
            <Pressable
              key={item.key}
              accessibilityRole="button"
              accessibilityLabel={`Perjalanan 30 hari, sekarang Day ${currentDay}`}
              accessibilityState={{ selected: active }}
              onPress={() => setTab(item.key)}
              style={({ pressed }) => [styles.navItem, { opacity: pressed ? 0.82 : 1 }]}>
              <View
                style={[
                  styles.centerFab,
                  {
                    borderColor: colors.bg,
                    backgroundColor: active ? colors.yellow : colors.primary,
                    shadowColor: active ? '#e0a81e' : colors.primaryDark,
                  },
                ]}>
                <CalendarSparkleIcon
                  size={29}
                  color={active ? '#7a5500' : '#fff'}
                  sparkle={active ? colors.primaryDark : colors.yellow}
                />
                <View style={[styles.fabBadge, { backgroundColor: active ? colors.primaryDark : colors.yellow }]}>
                  <AppText weight="extraBold" color={active ? '#fff' : '#7a5500'} style={styles.fabBadgeText}>
                    Day {currentDay}
                  </AppText>
                </View>
              </View>
            </Pressable>
          );
        }
        return (
          <Pressable
            key={item.key}
            accessibilityRole="button"
            accessibilityLabel={
              item.key === 'cards' && cardBadge > 0
                ? `Kartu Kata, ${cardBadge} kartu jatuh tempo hari ini`
                : item.label
            }
            accessibilityState={{ selected: active }}
            onPress={() => setTab(item.key)}
            style={({ pressed }) => [styles.navItem, { opacity: pressed ? 0.72 : 1 }]}>
            <View style={[styles.navIconWrap, active && { backgroundColor: colors.primarySoft }]}>
              <Ionicons name={item.icon} size={25} color={active ? colors.primaryDark : colors.muted} />
              {item.key === 'cards' && cardBadge > 0 ? (
                <View style={[styles.navBadge, { backgroundColor: colors.red }]}>
                  <AppText weight="extraBold" color="#fff" style={styles.navBadgeText}>
                    {cardBadge}
                  </AppText>
                </View>
              ) : null}
            </View>
            <AppText
              weight="bold"
              color={active ? colors.primaryDark : colors.muted}
              style={styles.navLabel}>
              {item.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 2,
    borderRadius: 24,
    padding: 18,
  },
  button: {
    minHeight: 54,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 3,
  },
  buttonText: {
    fontSize: 16,
    letterSpacing: 0.2,
    textAlign: 'center',
  },
  sectionTitle: {
    marginTop: 26,
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    gap: 12,
  },
  sectionTitleText: { fontSize: 18 },
  sectionRight: { fontSize: 13 },
  ringWrap: { width: 82, height: 82, flexShrink: 0 },
  ringText: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringValue: { fontSize: 25, lineHeight: 27, letterSpacing: -0.4 },
  ringSub: { fontSize: 10.5, marginTop: 3 },
  tierChip: {
    alignSelf: 'flex-start',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  tierText: { fontSize: 12 },
  sheetDim: {
    flex: 1,
    backgroundColor: 'rgba(4,25,20,0.48)',
  },
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    maxHeight: '88%',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    paddingHorizontal: 22,
    paddingTop: 12,
    paddingBottom: 28,
  },
  grab: {
    alignSelf: 'center',
    width: 46,
    height: 5,
    borderRadius: 99,
    marginBottom: 18,
  },
  bottomNav: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    minHeight: 76,
    borderTopWidth: 1,
    paddingTop: 8,
    paddingHorizontal: 8,
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  navItem: {
    flex: 1,
    minHeight: 58,
    alignItems: 'center',
    justifyContent: 'flex-start',
    gap: 3,
  },
  navIconWrap: {
    width: 52,
    height: 32,
    borderRadius: 99,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navLabel: { fontSize: 11.5, textAlign: 'center' },
  navBadge: {
    position: 'absolute',
    top: -7,
    right: -14,
    minWidth: 21,
    height: 21,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 5,
  },
  navBadgeText: { fontSize: 11, lineHeight: 13 },
  centerFab: {
    width: 62,
    height: 62,
    borderRadius: 31,
    borderWidth: 4,
    marginTop: -30,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 6,
  },
  fabBadge: {
    position: 'absolute',
    top: -10,
    right: -18,
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  fabBadgeText: { fontSize: 11, lineHeight: 13 },
});
