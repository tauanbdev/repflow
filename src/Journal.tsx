import { useEffect, useRef, useState } from "react";
import { View, Image, Modal, SafeAreaView } from "react-native";
import { type Session, uid, day, duration } from "./domain";
import { usePalette, B, Chip, H, I, Sub, T, Tap, useApp, fmt } from "./ui";
import { groups } from "./catalog";
import { journalFile, chooseImage, encodeImage } from "./device";

export function Picture({
  id,
  small = false,
  contain = false,
  onReady,
}: {
  id: string;
  small?: boolean;
  contain?: boolean;
  onReady?: (ok: boolean) => void;
}) {
  const photoLabel = useApp().t("Foto do diário|Journal photo");
  const [uri, set] = useState("");
  useEffect(() => {
    let live = true;
    set("");
    journalFile(id)
      .then((pair) => {
        if (live) set(pair?.[small ? 1 : 0] || "!");
      })
      .catch(() => {
        if (live) set("!");
      });
    return () => {
      live = false;
    };
  }, [id, small]);
  return uri === "!" ? (
    <I n="alert-circle" />
  ) : uri ? (
    <Image
      accessibilityLabel={photoLabel}
      onLoad={() => onReady?.(true)}
      onError={() => {
        set("!");
        onReady?.(false);
      }}
      resizeMode={contain ? "contain" : "cover"}
      source={{ uri }}
      style={{ width: "100%", height: "100%" }}
    />
  ) : null;
}
export function PhotoEntry({
  w,
  active = false,
}: {
  w: Session;
  active?: boolean;
}) {
  const { s, bg } = usePalette();

  const { d, save, run, ask, t, toast } = useApp();
  const [draft, set] = useState<Awaited<ReturnType<typeof chooseImage>>>(),
    [full, show] = useState(false),
    [loaded, ready] = useState(false),
    [busy, wait] = useState(false);
  const ref = useRef<View>(null);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  const choose = (camera: boolean) =>
    run(async () => {
      const image = await chooseImage(camera);
      if (image) {
        ready(false);
        set(image);
      }
    });
  const latest = useRef({ d, save });
  latest.current = { d, save };
  function change(picture?: string) {
    const { d, save } = latest.current;
    if (active)
      return (
        d.active?.id === w.id &&
        save({ active: { ...d.active, picture, lastAction: Date.now() } })
      );
    const ok = save({
      history: d.history.map((x) => (x.id === w.id ? { ...x, picture } : x)),
    });

    return ok;
  }
  function store() {
    if (!loaded || busy || !draft) return;
    wait(true);
    run(async () => {
      try {
        const pair = await encodeImage(ref, draft),
          id = uid();
        await journalFile(id, pair);
        if (mounted.current && change(id)) {
          set(undefined);
          toast("Foto salva no diário.|Photo saved.");
        } else await journalFile(id, null);
      } finally {
        wait(false);
      }
    });
  }
  return (
    <View style={s.block}>
      {draft ? (
        <>
          <View
            ref={ref}
            collapsable={false}
            style={{
              width: "100%",
              aspectRatio: draft.ratio,
              backgroundColor: bg,
            }}
          >
            <Image
              source={{ uri: draft.uri }}
              onLoad={() => ready(true)}
              onError={() => {
                set(undefined);
                toast("Foto indisponível.|Photo unavailable.");
              }}
              style={{ width: "100%", height: "100%" }}
            />
          </View>
          <B
            v={busy ? "Salvando…|Saving…" : "Salvar registro|Save entry"}
            go={store}
          />
          {!busy && <B soft v="Cancelar|Cancel" go={() => set(undefined)} />}
        </>
      ) : (
        <>
          {w.picture ? (
            <Tap label={t("Ampliar foto|Open photo")} go={() => show(true)}>
              <View
                style={{
                  aspectRatio: 1,
                  width: "100%",
                  borderRadius: 20,
                  overflow: "hidden",
                }}
              >
                <Picture id={w.picture} />
              </View>
            </Tap>
          ) : (
            <Sub v="Foto do treino · opcional|Workout photo · optional" />
          )}
          <View style={s.row}>
            <B soft flex v="Câmera|Camera" go={() => choose(true)} />
            <B
              soft
              flex
              v={w.picture ? "Trocar foto|Replace photo" : "Galeria|Gallery"}
              go={() => choose(false)}
            />
            {w.picture && (
              <Tap
                label={t("Excluir foto|Delete photo")}
                go={() =>
                  ask("Excluir a foto deste treino?|Delete this photo?", () =>
                    change(),
                  )
                }
              >
                <I n="trash-2" on />
              </Tap>
            )}
          </View>
          <Modal visible={full} onRequestClose={() => show(false)}>
            <SafeAreaView style={{ flex: 1, backgroundColor: bg }}>
              <View style={s.fill}>
                {w.picture && <Picture id={w.picture} contain />}
              </View>
              <B soft v="Fechar|Close" go={() => show(false)} />
            </SafeAreaView>
          </Modal>
        </>
      )}
    </View>
  );
}
export function RecordRow({ w }: { w: Session }) {
  const { s, bg } = usePalette();

  const { go, t, ex } = useApp();
  return (
    <Tap go={() => go("summary", w.id)}>
      <View style={[s.box, s.row, { padding: 10 }]}>
        <View
          style={[
            s.center,
            {
              width: 60,
              height: 60,
              borderRadius: 13,
              overflow: "hidden",
              backgroundColor: bg,
            },
          ]}
        >
          {w.picture ? <Picture small id={w.picture} /> : <I n="check" on />}
        </View>
        <View style={s.fill}>
          <T bold>{t("Treino |Workout ") + w.name}</T>
          <Sub
            v={[...new Set(w.items.map((i) => t(groups[ex(i.id).g])))].join(
              " · ",
            )}
          />
        </View>
        <T size={13}>{Math.round(duration(w) / 60000)} min</T>
        <I n="chevron-right" />
      </View>
    </Tap>
  );
}
export function Journal() {
  const { s, bg, coral } = usePalette();

  const { d, t, go } = useApp(),
    [filter, F] = useState(0),
    [limit, L] = useState(20),
    [pair, P] = useState<string[]>([]);
  const rows = d.history.filter((w) => !filter || w.picture);
  return (
    <>
      <View style={s.between}>
        <H v="Diário|Journal" />
        <Tap label={t("Calendário|Calendar")} go={() => go("calendar")}>
          <I n="calendar" on />
        </Tap>
      </View>
      <View style={s.wrap}>
        {["Todos|All", "Com fotos|Photos", "Comparar|Compare"].map((v, i) => (
          <Chip key={v} v={v} on={filter === i} go={() => F(i)} />
        ))}
      </View>
      {filter === 2 ? (
        <>
          <Sub v="Escolha duas fotos para comparar.|Choose two photos to compare." />
          <View style={s.row}>
            {pair.map((id) => (
              <Tap key={id} flex go={() => go("summary", id)}>
                <View
                  style={{
                    width: "100%",
                    aspectRatio: 0.65,
                    backgroundColor: bg,
                  }}
                >
                  <Picture
                    id={rows.find((w) => w.id === id)!.picture!}
                    contain
                  />
                </View>
                <Sub v={day(rows.find((w) => w.id === id)!.end)} />
              </Tap>
            ))}
          </View>
          <View style={s.wrap}>
            {rows.slice(0, limit).map((w) => (
              <View key={w.id} style={{ width: "31%" }}>
                <Tap
                  go={() =>
                    P(
                      pair.includes(w.id)
                        ? pair.filter((x) => x !== w.id)
                        : [...pair.slice(-1), w.id],
                    )
                  }
                >
                  <View
                    style={{
                      aspectRatio: 1,
                      width: "100%",
                      overflow: "hidden",
                      borderRadius: 12,
                      borderWidth: 2,
                      borderColor: pair.includes(w.id) ? coral : bg,
                    }}
                  >
                    <Picture small id={w.picture!} />
                  </View>
                  <Sub v={fmt(w.end)} />
                </Tap>
              </View>
            ))}
          </View>
        </>
      ) : (
        rows.slice(0, limit).map((w, i) => (
          <View key={w.id} style={{ gap: 8 }}>
            {(!i || day(rows[i - 1].end) !== day(w.end)) && (
              <Sub
                v={new Date(w.end).toLocaleDateString(t("pt-BR|en-US"), {
                  weekday: "long",
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}
              />
            )}
            <RecordRow w={w} />
          </View>
        ))
      )}
      {!rows.length && (
        <Sub v="Nenhum registro. Adicione uma foto no resumo de um treino.|No entries. Add a photo to a workout summary." />
      )}
      {rows.length > limit && (
        <B soft v="Ver mais|More" go={() => L(limit + 20)} />
      )}
    </>
  );
}
