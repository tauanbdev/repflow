import * as Picker from "expo-document-picker";
import * as FS from "expo-file-system/legacy";
import * as Photo from "expo-image-picker";
import { activateKeepAwakeAsync, deactivateKeepAwake } from "expo-keep-awake";
import * as N from "expo-notifications";
import * as Share from "expo-sharing";
import { Platform, Vibration } from "react-native";
import { captureRef } from "react-native-view-shot";
import type { Profile } from "./domain";
N.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});
export function awake(on: boolean) {
  return on ? activateKeepAwakeAsync("train") : deactivateKeepAwake("train");
}
export const native = true;
export async function send(name: string, data: string) {
  const uri = FS.cacheDirectory + name;
  await FS.writeAsStringAsync(uri, data);
  try {
    await Share.shareAsync(uri);
  } finally {
    // Exports can contain personal data; do not leave them in the cache.
    await FS.deleteAsync(uri, { idempotent: true }).catch(() => {});
  }
}
export async function pick() {
  const f = await Picker.getDocumentAsync({
    type: "*/*",
    copyToCacheDirectory: true,
  });
  if (!f.canceled) {
    if ((f.assets[0].size || 0) > 160000000) throw Error();
    return FS.readAsStringAsync(f.assets[0].uri);
  }
}
export async function photo() {
  const f = await Photo.launchImageLibraryAsync({
    base64: true,
    allowsEditing: true,
    aspect: [1, 1],
    quality: 0.35,
  });
  if (!f.canceled && f.assets[0].base64) {
    if (f.assets[0].base64.length > 2000000) throw Error();
    return "data:image/jpeg;base64," + f.assets[0].base64;
  }
}
export async function story(ref: React.RefObject<unknown>) {
  await Share.shareAsync(
    await captureRef(ref, { width: 1080, height: 1920, format: "png" }),
  );
}
export async function reminders(p: Profile) {
  if (p.days.length || p.alert || p.weekly) {
    if (Platform.OS === "android")
      await N.setNotificationChannelAsync("default", {
        name: "RepFlow",
        importance: N.AndroidImportance.HIGH,
      });
    if (!(await N.requestPermissionsAsync()).granted) throw Error();
  }
  const [hour, minute] = p.remind.split(":").map(Number);
  // Cancel only our reminders; the "rest" alarm must survive this.
  for (const n of await N.getAllScheduledNotificationsAsync())
    if (n.identifier !== "rest")
      await N.cancelScheduledNotificationAsync(n.identifier);
  for (const i of [...p.days, ...(p.weekly ? [7] : [])])
    await N.scheduleNotificationAsync({
      identifier: "reminder-" + i,
      content: {
        title: "RepFlow",
        body:
          i === 7
            ? p.lang
              ? "Review your week"
              : "Confira sua evolução semanal"
            : p.lang
              ? "Workout time"
              : "Hora do treino",
        sound: p.sound ? "default" : false,
      },
      trigger: {
        type: N.SchedulableTriggerInputTypes.WEEKLY,
        weekday: i === 7 ? 1 : ((i + 1) % 7) + 1,
        hour,
        minute,
      },
    });
}
export async function alarm(until: number, p: Profile) {
  await N.cancelScheduledNotificationAsync("rest");
  if (p.alert && until > Date.now())
    await N.scheduleNotificationAsync({
      identifier: "rest",
      content: {
        title: "RepFlow",
        body: p.lang ? "Rest finished" : "Descanso concluído",
        sound: p.sound ? "default" : false,
      },
      trigger: {
        type: N.SchedulableTriggerInputTypes.DATE,
        date: new Date(until),
      },
    });
}
export function buzz(ms: number) {
  Vibration.vibrate(ms);
}
export async function chooseImage(camera: boolean) {
  if (camera && !(await Photo.requestCameraPermissionsAsync()).granted)
    throw Error();
  const result = await (
    camera ? Photo.launchCameraAsync : Photo.launchImageLibraryAsync
  )({ quality: 0.88, mediaTypes: ["images"] });
  if (result.canceled) return;
  const { uri, width, height } = result.assets[0];
  return { uri, ratio: width / height, thumb: "" };
}
export async function encodeImage(
  ref: React.RefObject<unknown>,
  image: { ratio: number },
) {
  const scale = Math.min(1, image.ratio);
  const render = (size: number) =>
    captureRef(ref, {
      width: Math.round(size * scale),
      height: Math.round((size * scale) / image.ratio),
      format: "jpg",
      quality: 0.82,
      result: "base64",
    }).then((v) => "data:image/jpeg;base64," + v.replace(/\s/g, ""));
  return [await render(1280), await render(180)];
}
export async function journalFile(
  id: string,
  value?: string[] | null,
): Promise<string[] | undefined> {
  if (!/^[a-z0-9]{6,40}$/.test(id) || !FS.documentDirectory) throw Error();
  const path = FS.documentDirectory + "journal-" + id + ".json";
  if (value === undefined) return JSON.parse(await FS.readAsStringAsync(path));
  if (value === null) await FS.deleteAsync(path, { idempotent: true });
  else {
    const tmp = path + ".tmp";
    await FS.writeAsStringAsync(tmp, JSON.stringify(value));
    await FS.deleteAsync(path, { idempotent: true });
    await FS.moveAsync({ from: tmp, to: path });
  }
}
export async function journalIds(): Promise<string[]> {
  if (!FS.documentDirectory) return [];
  const names = await FS.readDirectoryAsync(FS.documentDirectory);
  return names
    .filter((n) => /^journal-[a-z0-9]{6,40}\.json$/.test(n))
    .map((n) => n.slice(8, -5));
}
