import { Journal } from "./src/Journal";
import { backup, restorePictures } from "./src/archive";
import { useFonts } from "expo-font";
import { useEffect, useRef, useState } from "react";
import {
  Animated,
  AppState,
  BackHandler,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  View,
} from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { Calendar, Home, Tools } from "./src/Home";
import { Catalog } from "./src/Library";
import { Edit, Plans } from "./src/Plans";
import { Alerts, ProfilePage } from "./src/Profile";
import { Medals, Progress, Summary } from "./src/Progress";
import { Train } from "./src/Train";
import { library } from "./src/catalog";
import * as device from "./src/device";
import {
  type State,
  validateDates,
  decode,
  start,
  pauseIfIdle,
} from "./src/domain";
import {
  B,
  Context,
  palette,
  type Ctx,
  I,
  Logo,
  type Page,
  T,
  Tap,
  bg,
  coral,
  s,
} from "./src/ui";
import { read, write, recovery } from "./storage";
const tabs: Page[] = ["home", "plans", "progress", "profile"];
function boot() {
  try {
    return read();
  } catch {
    return null;
  }
}
export default function App() {
  const [issue, report] = useState(""),
    [candidate, choose] = useState<State | null>(null),
    [d, D] = useState(boot),
    [loaded, err] = useFonts({
      medium: require("./node_modules/@expo-google-fonts/manrope/500Medium/Manrope_500Medium.ttf"),
      heavy: require("./node_modules/@expo-google-fonts/manrope/800ExtraBold/Manrope_800ExtraBold.ttf"),
    });
  if (!loaded && !err)
    return (
      <View style={[s.fill, s.center, { backgroundColor: bg }]}>
        <Logo />
      </View>
    );
  return (
    <SafeAreaProvider>
      <SafeAreaView style={[s.fill, { backgroundColor: bg }]}>
        <StatusBar barStyle="light-content" />
        {d ? (
          <Root seed={d} />
        ) : (
          <View style={s.box}>
            <T>
              Não foi possível abrir os dados locais. Seus registros ainda não
              foram alterados.
            </T>
            {!!issue && <T color={coral}>{issue}</T>}
            {candidate ? (
              <>
                <T>
                  Restaurar {candidate.history.length} treinos e{" "}
                  {candidate.plans.length} fichas? Isso substituirá os dados
                  locais.
                </T>
                <B
                  v="Confirmar recuperação"
                  go={async () => {
                    try {
                      let applied: State | undefined;
                      const apply = (v: State) => {
                        write(v);
                        applied = v;
                        D(v);
                        return true;
                      };
                      if ("photos" in candidate)
                        await restorePictures(candidate, apply);
                      else apply(candidate);
                      // The restored state replaces local data: remove
                      // journal photos it does not reference.
                      if (applied) {
                        const kept = new Set(
                          applied.history.map((w) => w.picture),
                        );
                        kept.add(applied.active?.picture);
                        for (const id of await device
                          .journalIds()
                          .catch(() => [] as string[]))
                          if (!kept.has(id))
                            await device
                              .journalFile(id, null)
                              .catch(() => {});
                      }
                    } catch {
                      report(
                        "Falha ao gravar. Verifique o espaço e feche outras abas.",
                      );
                    }
                  }}
                />
                <B soft v="Cancelar" go={() => choose(null)} />
              </>
            ) : (
              <>
                <B v="Tentar novamente" go={() => D(boot())} />
                <B
                  soft
                  v="Usar cópia local"
                  go={() => {
                    try {
                      const a = recovery();
                      if (!a) throw Error();
                      report("");
                      choose(a);
                    } catch {
                      report(
                        "Cópia local indisponível. Importe um backup JSON.",
                      );
                    }
                  }}
                />
                <B
                  soft
                  v="Recuperar backup"
                  go={async () => {
                    try {
                      const raw = await device.pick();
                      if (!raw) return;
                      if (JSON.parse(raw).kind === "plan") throw Error();
                      const data = decode(raw);
                      validateDates(data);
                      if (!("photos" in data))
                        Object.assign(data, { photos: {} });
                      report("");
                      choose(data);
                    } catch {
                      report(
                        "Arquivo inválido. Selecione um backup completo do RepFlow.",
                      );
                    }
                  }}
                />
              </>
            )}
          </View>
        )}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
function Root({ seed }: { seed: State }) {
  const [d, D] = useState(seed),
    [routes, R] = useState<[Page, string][]>([
      [seed.ready ? "home" : "onboard", ""],
    ]),
    [now, N] = useState(Date.now),
    [msg, M] = useState(""),
    [question, Q] = useState<{ text: string; fn: () => void }>();
  const { s, bg, coral, line, muted, tint } = palette(d.p.light, d.p.accent);
  const [page, arg] = routes.at(-1)!,
    p = d.p,
    ref = useRef<ScrollView>(null),
    timer = useRef<ReturnType<typeof setTimeout> | null>(null),
    alarm = useRef(0),
    fade = useRef(new Animated.Value(0)).current;
  const t = (v: string) => v.split("|")[p.lang] ?? v,
    all = [...library, ...d.custom];
  function scroll() {
    Keyboard.dismiss();
    ref.current?.scrollTo({ y: 0, animated: false });
  }
  function toast(v: string) {
    M(t(v));
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => M(""), 3300);
  }
  const [failure, failed] = useState(""),
    pending = useRef<State | null>(null),
    delay = useRef<ReturnType<typeof setTimeout> | null>(null);
  function persist(next: State) {
    try {
      write(next);
      pending.current = null;
      failed("");
      return true;
    } catch (err) {
      failed(
        err instanceof Error && err.message === "conflict"
          ? "Outra aba está aberta ou alterou os dados. Feche a outra aba e recarregue. As mudanças locais não foram salvas.|Another tab is open or changed your data. Close it and reload. Local changes were not saved."
          : "Falha ao salvar. Verifique o espaço livre e tente novamente.|Unable to save. Check available storage and retry.",
      );
      M("");
      return false;
    }
  }
  function flush() {
    if (delay.current) clearTimeout(delay.current);
    return !pending.current || persist(pending.current);
  }
  function save(delta: Partial<State>, defer = false) {
    const next = { ...d, ...delta };
    if (delay.current) clearTimeout(delay.current);
    if (defer) {
      pending.current = next;
      D(next);
      delay.current = setTimeout(flush, 240);
      return true;
    }
    if (!persist(next)) return false;
    // Physically delete journal photos the new state no longer references
    // (deleted/replaced photo, deleted session, erased data, restore).
    const kept = new Set(next.history.map((w) => w.picture));
    kept.add(next.active?.picture);
    for (const w of d.active ? [...d.history, d.active] : d.history)
      if (w.picture && !kept.has(w.picture))
        void device
          .journalFile(w.picture, null)
          .catch(() => toast("Erro ao remover foto.|Error removing photo."));
    if (
      delta.history ||
      next.active?.until !== d.active?.until ||
      d.active?.paused !== next.active?.paused
    )
      N(Date.now());
    D(next);
    return true;
  }
  useEffect(() => {
    const sub = AppState.addEventListener("change", (v) => {
      if (v !== "active") flush();
      else N(Date.now());
    });
    if (Platform.OS === "web") window.addEventListener("pagehide", flush, true);
    return () => {
      sub.remove();
      if (Platform.OS === "web")
        window.removeEventListener("pagehide", flush, true);
      flush();
    };
  }, []);
  useEffect(() => {
    if (!d.active || failure) return;
    const paused = pauseIfIdle(d.active, now);
    if (paused !== d.active && save({ active: paused }))
      toast("Treino pausado por inatividade.|Workout paused after inactivity.");
  }, [d.active, now, failure]);
  const go: Ctx["go"] = (v, a = "") => {
    flush();
    N(Date.now());
    M("");
    scroll();
    R((r) => [
      ...(tabs.includes(v) || v === "onboard"
        ? []
        : v === "summary" && page !== "journal" && page !== "calendar"
          ? [["home", ""] as [Page, string]]
          : r),
      [v, a],
    ]);
  };
  const back = () => {
    if (page === "edit" || (page === "session" && arg)) {
      Q({
        text: t("Sair sem salvar as alterações?|Exit without saving changes?"),
        fn: leave,
      });
      return;
    }
    leave();
  };
  const leave = () => {
    flush();
    scroll();
    R((r) => (r.length > 1 ? r.slice(0, -1) : [["home", ""]]));
  };
  const run: Ctx["run"] = async (fn) => {
    try {
      await fn();
    } catch (error) {
      if (error instanceof Error && error.message === "future") {
        toast(
          "O backup contém treino no futuro. Confira a data do aparelho.|Future workout in backup. Check device date.",
        );
        return;
      }
      if (error instanceof Error && error.message === "large") {
        toast(
          "Use Backup em partes no Perfil para diários acima de 150 MB.|Use Split backup in Profile for journals over 150 MB.",
        );
        return;
      }
      toast(
        "Não foi possível concluir. Verifique o arquivo ou a permissão.|Action failed. Check file or permission.",
      );
    }
  };
  const ctx: Ctx = {
    d,
    p,
    t,
    save,
    pref: (v) =>
      save(
        { p: { ...p, ...v } },
        v.name !== undefined || v.height !== undefined,
      ),
    now,
    go,
    back: leave,
    toast,
    scroll,
    run,
    all,
    arg,
    ex: (id) => all.find((x) => x.id === id)!,
    ask: (v, fn) => {
      Keyboard.dismiss();
      Q({ text: t(v), fn });
    },
    launch: (a) => {
      if (d.active) {
        go("session");
        toast("Retomamos o treino em andamento.|Resumed current workout.");
        return;
      }
      if (
        save({
          active: start(a, d.history),
          selected: a.items.length ? a.id : d.selected,
        })
      )
        go("session");
    },
  };
  useEffect(() => {
    const id = setInterval(
      () => N(Date.now()),
      d.active && !d.active.paused ? 1000 : 30000,
    );
    return () => clearInterval(id);
  }, [!!d.active, d.active?.paused]);
  useEffect(() => {
    const onBack = () => {
      if (question) {
        Q(undefined);
        return true;
      }
      if (page === "home" || page === "onboard") return false;
      back();
      return true;
    };
    if (Platform.OS === "web") {
      window.repFlowBack = onBack;
      return () => {
        delete window.repFlowBack;
      };
    }
    const sub = BackHandler.addEventListener("hardwareBackPress", onBack);
    return () => sub.remove();
  }, [page, question, arg, p.lang]);
  useEffect(() => {
    fade.setValue(p.motion ? 0 : 1);
    Animated.timing(fade, {
      toValue: 1,
      duration: p.motion ? 230 : 0,
      useNativeDriver: Platform.OS !== "web",
    }).start();
  }, [page]);
  useEffect(() => {
    if (device.native)
      run(() => device.awake(!!d.active && !d.active.paused && p.awake));
  }, [!!d.active, d.active?.paused, p.awake]);
  useEffect(() => {
    if (device.native) run(() => device.alarm(d.active?.until || 0, p));
  }, [d.active?.until, p.alert]);
  useEffect(() => {
    const until = d.active?.until;
    if (until && until <= now && alarm.current !== until) {
      alarm.current = until;
      if (p.vibrate) device.buzz(300);
      toast("Descanso concluído|Rest complete");
    }
  }, [now, d.active?.until]);
  const top = tabs.includes(page);
  return (
    <Context.Provider value={ctx}>
      <View style={{ flex: 1, backgroundColor: bg }}>
        <StatusBar barStyle={p.light ? "dark-content" : "light-content"} />
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={[
            s.fill,
            { width: "100%", maxWidth: 540, alignSelf: "center" },
          ]}
        >
          {!top && page !== "onboard" && (
            <View style={[s.between, { paddingHorizontal: 20 }]}>
              <Tap label={t("Voltar|Back")} go={back}>
                <I n={page === "session" ? "chevron-down" : "arrow-left"} />
              </Tap>
              <T size={13} color={muted}>
                repflow.
              </T>
            </View>
          )}
          <ScrollView
            ref={ref}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{
              padding: 20,
              paddingBottom: 40,
              paddingTop: top ? 18 : 6,
            }}
          >
            <Animated.View key={page + arg} style={{ gap: 17, opacity: fade }}>
              {page === "home" ? (
                <Home />
              ) : page === "journal" ? (
                <Journal />
              ) : page === "calendar" ? (
                <Calendar />
              ) : page === "tools" ? (
                <Tools />
              ) : page === "alerts" ? (
                <Alerts />
              ) : page === "plans" ? (
                <Plans />
              ) : page === "edit" ? (
                <Edit />
              ) : page === "catalog" || page === "map" ? (
                <Catalog map={page === "map"} />
              ) : page === "profile" || page === "onboard" ? (
                <ProfilePage intro={page === "onboard"} />
              ) : page === "session" ? (
                <Train />
              ) : page === "medals" ? (
                <Medals />
              ) : page === "summary" || page === "story" ? (
                <Summary story={page === "story"} />
              ) : (
                <Progress />
              )}
            </Animated.View>
          </ScrollView>
          {!!failure && (
            <View style={s.box}>
              <T size={14} color={coral}>
                {t(failure)}
              </T>
              <View style={s.row}>
                {Platform.OS === "web" && failure.includes("aba") ? (
                  <B
                    flex
                    soft
                    v="Recarregar|Reload"
                    go={() => window.location.reload()}
                  />
                ) : pending.current ? (
                  <B flex soft v="Tentar novamente|Retry" go={() => flush()} />
                ) : null}
                <B
                  soft
                  flex
                  v="Exportar cópia|Export copy"
                  go={() => run(() => backup(d))}
                />
              </View>
            </View>
          )}
          {!!msg && (
            <View
              accessibilityLiveRegion="polite"
              style={{ padding: 10, backgroundColor: tint }}
            >
              <T size={14}>{msg}</T>
            </View>
          )}
          {!!d.active &&
            page !== "session" &&
            page !== "home" &&
            page !== "onboard" && (
              <Tap go={() => go("session")}>
                <View style={s.center}>
                  <T color={coral}>
                    {t("Continuar treino|Resume workout")} · {d.active.name}
                  </T>
                </View>
              </Tap>
            )}
          {top && (
            <View
              style={[
                s.between,
                { borderTopWidth: 1, borderColor: line, padding: 12 },
              ]}
            >
              {tabs.map((v, i) => (
                <Tap flex key={v} go={() => go(v)} on={page === v}>
                  <View style={[s.center, { gap: 5 }]}>
                    <I
                      n={
                        (["home", "layers", "trending-up", "user"] as const)[i]
                      }
                      on={page === v}
                    />
                    <T size={12} color={page === v ? coral : muted}>
                      {t(
                        [
                          "Início|Home",
                          "Treinos|Plans",
                          "Evolução|Progress",
                          "Perfil|Profile",
                        ][i],
                      )}
                    </T>
                  </View>
                </Tap>
              ))}
            </View>
          )}
          {question && (
            <View
              style={{
                position: "absolute",
                inset: 0,
                justifyContent: "center",
                padding: 22,
                backgroundColor: "#050406de",
              }}
            >
              <View style={s.box}>
                <T size={20}>{question.text}</T>
                <B
                  v="Confirmar|Confirm"
                  go={() => {
                    Q(undefined);
                    question.fn();
                  }}
                />
                <B soft v="Cancelar|Cancel" go={() => Q(undefined)} />
              </View>
            </View>
          )}
        </KeyboardAvoidingView>
      </View>
    </Context.Provider>
  );
}
