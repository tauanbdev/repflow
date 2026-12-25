import Feather from "@expo/vector-icons/Feather";
import React, { createContext, useContext } from "react";
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { gear, groups, type Exercise } from "./catalog";
import { type Plan, type Profile, type State } from "./domain";
export const coral = "#ff7554",
  cream = "#f7f2ec",
  muted = "#b4afb7",
  line = "#343035",
  bg = "#100f12",
  panel = "#1d1b20";
export const s = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 10 },
  between: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  wrap: { flexDirection: "row", flexWrap: "wrap", gap: 7 },
  block: { gap: 14 },
  box: { backgroundColor: panel, padding: 16, borderRadius: 20, gap: 12 },
  fill: { flex: 1 },
  rule: { borderBottomColor: line, borderBottomWidth: 1, paddingVertical: 8 },
  center: { alignItems: "center", justifyContent: "center" },
});
const accents = ["#ff7554", "#68dfc4", "#c6acff", "#8ec7ff"];
const lightAccents = ["#ac391f", "#006858", "#6942ae", "#195ba0"];
export function palette(light = false, accent = 0) {
  const color = (light ? lightAccents : accents)[accent] || coral;
  const border = light ? "#d6d2cf" : line;
  const surface = light ? "#ffffff" : panel;
  return {
    bg: light ? "#f4f2ef" : bg,
    cream: light ? "#201c21" : cream,
    coral: color,
    muted: light ? "#605960" : muted,
    line: border,
    panel: surface,
    soft: light ? "#e9e5e4" : "#302d33",
    tint: color + (light ? "12" : "21"),
    s: {
      ...s,
      box: { ...s.box, backgroundColor: surface },
      rule: { ...s.rule, borderBottomColor: border },
    },
  };
}
const themes = [false, true].map((l) => accents.map((_, i) => palette(l, i)));
export function usePalette() {
  const { p } = useApp();
  return themes[Number(!!p?.light)][p?.accent || 0];
}
export type Page =
  | "home"
  | "plans"
  | "progress"
  | "profile"
  | "catalog"
  | "map"
  | "edit"
  | "session"
  | "summary"
  | "medals"
  | "calendar"
  | "journal"
  | "story"
  | "tools"
  | "onboard"
  | "alerts";
export type Ctx = {
  d: State;
  p: Profile;
  save: (v: Partial<State>, defer?: boolean) => boolean;
  pref: (v: Partial<Profile>) => void;
  go: (v: Page, arg?: string) => void;
  back: () => void;
  t: (v: string) => string;
  now: number;
  all: Exercise[];
  ex: (id: string) => Exercise;
  arg: string;
  toast: (v: string) => void;
  ask: (msg: string, fn: () => void) => void;
  run: (fn: () => Promise<void>) => Promise<void>;
  launch: (v: Plan) => void;
  scroll: () => void;
};
export const Context = createContext<Ctx>({
  t: (v: string) => v.split("|")[0],
} as Ctx);
export const useApp = () => useContext(Context);
type Kids = { children: React.ReactNode };
export function T({
  children,
  size = 15,
  color,
  bold = false,
}: { size?: number; color?: string; bold?: boolean } & Kids) {
  const { cream } = usePalette();

  const { p } = useApp();
  return (
    <Text
      accessibilityRole={size >= 25 && bold ? "header" : undefined}
      style={{
        fontFamily: bold ? "heavy" : "medium",
        color: color ?? cream,
        fontSize: size * (p?.big ? 1.1 : 1),
        flexShrink: 1,
        letterSpacing: size >= 25 ? -1.1 : 0,
        fontVariant: ["tabular-nums"],
      }}
    >
      {children}
    </Text>
  );
}
type IconName = React.ComponentProps<typeof Feather>["name"];
export function I({ n, on = false }: { n: IconName; on?: boolean }) {
  const { coral, cream } = usePalette();

  return <Feather name={n} size={20} color={on ? coral : cream} />;
}
export function Tap({
  go,
  children,
  label,
  flex = false,
  on,
}: { go: () => void; label?: string; flex?: boolean; on?: boolean } & Kids) {
  const { s } = usePalette();

  return (
    <Pressable
      hitSlop={5}
      accessibilityRole="button"
      accessibilityState={on === undefined ? {} : { selected: on }}
      accessibilityLabel={label}
      onPress={go}
      style={({ pressed }) => [
        { minHeight: 44, justifyContent: "center", opacity: pressed ? 0.6 : 1 },
        flex && s.fill,
      ]}
    >
      {children}
    </Pressable>
  );
}
export function B({
  v,
  go,
  soft = false,
  flex = false,
}: {
  v: string;
  go: () => void;
  soft?: boolean;
  flex?: boolean;
}) {
  const { s, soft: softColor, coral, cream, bg } = usePalette();

  const { t } = useApp();
  return (
    <Tap label={t(v)} go={go} flex={flex}>
      <View
        style={[
          s.center,
          {
            padding: 14,
            borderRadius: 16,
            backgroundColor: soft ? softColor : coral,
          },
        ]}
      >
        <T size={15} bold color={soft ? cream : bg}>
          {t(v)}
        </T>
      </View>
    </Tap>
  );
}
export function H({ v, small = false }: { v: string; small?: boolean }) {
  return (
    <T bold size={small ? 19 : 31}>
      {useApp().t(v)}
    </T>
  );
}
export function Sub({ v }: { v: string }) {
  const { muted } = usePalette();

  return (
    <T size={13} color={muted}>
      {useApp().t(v)}
    </T>
  );
}
export function Link({
  v,
  go,
  n = "arrow-up-right",
  info,
}: {
  v: string;
  go: () => void;
  n?: IconName;
  info?: string;
}) {
  const { s } = usePalette();

  const { t } = useApp();
  return (
    <Tap go={go} label={t(v)}>
      <View style={[s.between, s.rule]}>
        <View style={s.fill}>
          <T bold>{t(v)}</T>
          {info && <Sub v={info} />}
        </View>
        <I n={n} on />
      </View>
    </Tap>
  );
}
export function Chip({
  v,
  on,
  go,
}: {
  v: string;
  on: boolean;
  go: () => void;
}) {
  const { tint, soft, coral, cream } = usePalette();

  const { t } = useApp();
  return (
    <Tap go={go} on={on} label={t(v)}>
      <View
        style={{
          borderRadius: 13,
          paddingHorizontal: 12,
          paddingVertical: 10,
          backgroundColor: on ? tint : soft,
        }}
      >
        <T size={13} color={on ? coral : cream}>
          {t(v)}
        </T>
      </View>
    </Tap>
  );
}
export function Choices({
  list,
  value,
  set,
  inline = false,
}: {
  list: string[];
  value: number | number[];
  set: (i: number) => void;
  inline?: boolean;
}) {
  const { s } = usePalette();

  const els = list.map((x, i) => (
    <Chip
      key={i}
      v={x}
      on={Array.isArray(value) ? value.includes(i) : value === i}
      go={() => set(i)}
    />
  ));
  return inline ? (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ gap: 7 }}
    >
      {els}
    </ScrollView>
  ) : (
    <View style={s.wrap}>{els}</View>
  );
}
export function Field({
  v,
  x,
  set,
  num = false,
  mini = false,
}: {
  v: string;
  x: string;
  set: (v: string) => void;
  num?: boolean;
  mini?: boolean;
}) {
  const { muted, soft, cream } = usePalette();

  const { t, toast } = useApp();
  return (
    <View
      style={{
        gap: 5,
        flexGrow: 1,
        flexBasis: mini ? 50 : "auto",
        minWidth: 0,
      }}
    >
      {!mini && <Sub v={v} />}
      <TextInput
        accessibilityLabel={t(v)}
        placeholder={mini ? "–" : t(v)}
        maxLength={num ? 10 : 160}
        placeholderTextColor={muted}
        keyboardType={num ? "decimal-pad" : "default"}
        value={x}
        onChangeText={(a) => {
          if (!num) return set(a.replaceAll("|", ""));
          const clean = a.trim().replace(",", ".");
          if (!/^\d*(?:\.\d*)?$/.test(clean) || clean === ".") {
            set("");
            toast(
              "Use um número positivo ou zero.|Enter a positive number or zero.",
            );
            return;
          }
          set(clean);
        }}
        style={{
          borderRadius: 11,
          paddingHorizontal: mini ? 4 : 12,
          minHeight: 46,
          backgroundColor: soft,
          textAlign: mini ? "center" : "left",
          color: cream,
          fontFamily: "medium",
          fontSize: 16,
        }}
      />
    </View>
  );
}
export function Wave({ i = 0 }: { i?: number }) {
  return (
    <View style={{ width: "100%", aspectRatio: 960 / 420 }}>
      <Image
        source={
          [
            require("../assets/wave0.png"),
            require("../assets/wave1.png"),
            require("../assets/wave2.png"),
          ][Math.abs(i) % 3]
        }
        style={{ width: "100%", height: "100%", borderRadius: 16 }}
      />
    </View>
  );
}
export function Logo() {
  const { s } = usePalette();

  return (
    <View style={[s.row, { gap: 3 }]}>
      <Image
        source={require("../assets/mark.png")}
        style={{ width: 44, height: 44 }}
      />
      <T size={23} bold>
        repflow.
      </T>
    </View>
  );
}
export const days = [
  "Seg|Mon",
  "Ter|Tue",
  "Qua|Wed",
  "Qui|Thu",
  "Sex|Fri",
  "Sáb|Sat",
  "Dom|Sun",
];
export const unit = (p: Profile) => (p.unit ? "lb" : "kg");
export const weight = (kg: number, p: Profile) =>
  +(kg * (p.unit ? 2.20462262 : 1)).toFixed(2);
export const kg = (x: number, p: Profile) =>
  +(x / (p.unit ? 2.20462262 : 1)).toFixed(4);
export const clock = (x: number) =>
  [Math.floor(x / 60), Math.floor(x % 60)]
    .map((v) => String(v).padStart(2, "0"))
    .join(":");
export const fmt = (x: number) =>
  new Date(x).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" });
export const desc = (x: Exercise, t: Ctx["t"]) =>
  t(groups[x.g]) + " · " + t(gear[x.e]);
export const pct = (x: number, y: number) =>
  !y ? "—" : (x > y ? "+" : "") + Math.round((x / y - 1) * 100) + "%";
