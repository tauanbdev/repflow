import { Rig } from "./Rig";
import { useEffect, useState } from "react";
import {
  AppState,
  Image,
  Modal,
  SafeAreaView,
  ScrollView,
  View,
} from "react-native";
import Body, { type Slug } from "react-native-body-highlighter";
import { gear, groups, type Exercise } from "./catalog";
import {
  done,
  modes,
  monday,
  record,
  stats,
  target,
  toggle,
  uid,
} from "./domain";
import { guide, levels } from "./guide";
import {
  usePalette,
  B,
  Chip,
  Choices,
  desc,
  Field,
  fmt,
  H,
  I,
  Link,
  Sub,
  T,
  Tap,
  unit,
  useApp,
  weight,
} from "./ui";
const slugs: Slug[] = [
  "chest",
  "upper-back",
  "deltoids",
  "biceps",
  "triceps",
  "abs",
  "quadriceps",
  "hamstring",
  "gluteal",
  "calves",
  "forearm",
  "trapezius",
  "adductors",
  "lower-back",
];
export function Anatomy({
  g = -1,
  counts,
  pick,
  back = false,
  size = 0.82,
  secondary = [],
}: {
  g?: number;
  counts?: number[];
  pick?: (n: number) => void;
  back?: boolean;
  size?: number;
  secondary?: number[];
}) {
  const { coral, s } = usePalette();

  const intensity = (i: number) =>
    counts && counts[i]
      ? counts[i] >= 10
        ? coral
        : counts[i] >= 5
          ? "#bf5941"
          : "#7a4035"
      : secondary.includes(i)
        ? "#9d5746"
        : "#413e44";
  return (
    <View style={s.center}>
      <Body
        side={back ? "back" : "front"}
        scale={size}
        border="#ada5a8"
        defaultFill="#353239"
        data={slugs.map((slug, i) => ({
          slug,
          color: g === i ? coral : intensity(i),
        }))}
        onBodyPartPress={(b) => {
          const n = slugs.indexOf(b.slug === "obliques" ? "abs" : b.slug!);
          if (n >= 0) pick?.(n);
        }}
      />
    </View>
  );
}
const clips: Record<string, number[]> = {
  "rf-0-0": [require("../bench.jpg"), require("../assets/bench1.jpg")],
  "rf-3-0": [require("../assets/curl0.jpg"), require("../assets/curl1.jpg")],
  "rf-6-0": [require("../assets/squat0.jpg"), require("../assets/squat1.jpg")],
  "rf-7-1": [require("../assets/stiff0.jpg"), require("../assets/stiff1.jpg")],
  "rf-2-0": [require("../assets/raise0.jpg"), require("../assets/raise1.jpg")],
  "rf-2-1": [require("../assets/press0.jpg"), require("../assets/press1.jpg")],
  "rf-1-0": [require("../assets/row0.jpg"), require("../assets/row1.jpg")],
  "rf-1-1": [require("../assets/lat0.jpg"), require("../assets/lat1.jpg")],
  "rf-4-0": [require("../assets/rope0.jpg"), require("../assets/rope1.jpg")],
  "rf-6-1": [require("../assets/legs0.jpg"), require("../assets/legs1.jpg")],
};
const tips: Record<string, string> = {
  "rf-0-0":
    "A barra desce em direção ao peito e retorna acima dos ombros.|The bar descends toward the chest and returns above the shoulders.",
  "rf-3-0":
    "Os cotovelos flexionam e a barra sobe em arco.|The elbows bend and the bar travels in an arc.",
  "rf-6-0":
    "Quadris e joelhos flexionam juntos na descida.|Hips and knees bend together on descent.",
  "rf-7-1":
    "O quadril recua enquanto a barra acompanha as pernas.|The hips move back as the bar tracks the legs.",
  "rf-2-0":
    "Os braços abrem para os lados até a linha dos ombros.|Arms lift out to shoulder level.",
  "rf-2-1":
    "Os halteres sobem da altura dos ombros acima da cabeça.|Weights move from shoulder level overhead.",
  "rf-1-0":
    "A alça se aproxima do tronco enquanto os cotovelos recuam.|The handle moves toward the torso as elbows travel back.",
  "rf-1-1":
    "A barra desce em direção à frente do peito.|The bar moves down in front of the chest.",
  "rf-4-0":
    "Os cotovelos se estendem enquanto a corda desce.|The elbows extend as the rope travels down.",
  "rf-6-1":
    "O carrinho se afasta com a extensão de quadris e joelhos.|The sled moves away as hips and knees extend.",
};
const support: Record<string, number[]> = {
  "rf-0-0": [4, 2],
  "rf-1-0": [3, 2],
  "rf-1-1": [3],
  "rf-2-1": [4],
  "rf-3-0": [10],
  "rf-6-0": [8, 7],
  "rf-6-1": [8],
  "rf-7-1": [8, 13],
};
import { pictures, type Frames } from "./pictures";
function Thumb({ x }: { x: Exercise }) {
  const pic = pictures[x.id];
  return pic ? (
    <Image
      accessible={false}
      source={pic.frames[0]}
      resizeMode="contain"
      style={{ width: 66, height: 44, borderRadius: 8 }}
    />
  ) : null;
}
function Stills({ x, pic }: { x: Exercise; pic: Frames }) {
  const { bg, s } = usePalette();

  const { t } = useApp(),
    [frame, setFrame] = useState(0),
    [full, expand] = useState(false);
  const body = (
    <View style={{ gap: 8 }}>
      <Tap
        label={t(x.name) + " · " + (frame + 1) + (pic.staticPose ? "/1" : "/2")}
        go={() => (pic.staticPose ? expand(!full) : setFrame(1 - frame))}
      >
        <View
          style={{
            width: "100%",
            aspectRatio: 1.5,
            borderRadius: 16,
            overflow: "hidden",
            backgroundColor: bg,
          }}
        >
          <Image
            key={x.id + "-" + frame}
            accessibilityLabel={t(x.name) + " · " + (frame + 1)}
            source={pic.frames[frame]}
            resizeMode="contain"
            style={{ width: "100%", height: "100%" }}
          />
        </View>
      </Tap>
      <View style={s.between}>
        {pic.staticPose ? (
          <Sub v="Posição estática|Static hold" />
        ) : (
          <Choices
            list={["Posição 1|Position 1", "Posição 2|Position 2"]}
            value={frame}
            set={setFrame}
          />
        )}
        <Tap label={t("Tela cheia|Full screen")} go={() => expand(!full)}>
          <I n={full ? "minimize" : "maximize"} />
        </Tap>
      </View>
      <Sub
        v={
          pic.photo
            ? "Fotos · Free Exercise DB"
            : "Ilustração · RepFlow|Illustration · RepFlow"
        }
      />
    </View>
  );
  return full ? (
    <Modal visible onRequestClose={() => expand(false)}>
      <SafeAreaView style={{ flex: 1, backgroundColor: bg }}>
        <ScrollView contentContainerStyle={{ padding: 20, gap: 16 }}>
          <H v={x.name} />
          {body}
          <B soft v="Voltar|Back" go={() => expand(false)} />
        </ScrollView>
      </SafeAreaView>
    </Modal>
  ) : (
    body
  );
}
export function Motion({ x }: { x: Exercise }) {
  const [mode, setMode] = useState(0);
  const pic = pictures[x.id];
  if (!pic) return <Holo x={x} />;
  return (
    <View style={{ gap: 8 }}>
      <Choices list={["HOLO", "Fotos|Photos"]} value={mode} set={setMode} />
      {!mode ? <Holo x={x} /> : <Stills x={x} pic={pic} />}
    </View>
  );
}
export function Cover({ ids }: { ids: string[] }) {
  const { ex } = useApp();
  const id = ids.find((id) => pictures[id]) || ids[0];
  if (!id) return null;
  const x = ex(id);
  return (
    <View style={{ alignSelf: "center", width: "100%", maxWidth: 290, gap: 4 }}>
      <Holo key={id} x={x} />
      <Sub v={x.name} />
    </View>
  );
}
function Holo({ x }: { x: Exercise }) {
  const { s, bg, coral } = usePalette();

  const { t, p } = useApp(),
    [play, set] = useState(p.autoplay),
    [visible, show] = useState(AppState.currentState !== "background"),
    [speed, rate] = useState(1),
    [angle, turn] = useState(0),
    [n, step] = useState(0),
    [full, open] = useState(false),
    [zoom, scale] = useState(false);
  const clip = clips[x.id],
    animated = !!clip || !!pictures[x.id],
    frame = Math.round(19 - Math.abs(19 - n));
  useEffect(() => {
    const sub = AppState.addEventListener("change", (state) =>
      show(state === "active"),
    );
    return () => sub?.remove();
  }, []);
  useEffect(() => {
    if (!play || !visible || !animated) return;
    let last = Date.now();
    const id = setInterval(
      () => {
        const now = Date.now(),
          delta = Math.max(0, Math.min(180, now - last));
        last = now;
        step((a) => (a + (delta * speed) / 80) % 38);
      },
      clip ? 80 / speed : 40,
    );
    return () => clearInterval(id);
  }, [play, speed, visible, animated, clip]);
  if (!clip && !pictures[x.id])
    return (
      <Anatomy
        g={x.g}
        size={0.47}
        back={[1, 4, 7, 8, 9, 11, 13].includes(x.g)}
      />
    );
  const content = (
    <View style={s.block}>
      <View
        style={{
          width: "100%",
          aspectRatio: clip && x.g === 0 ? 1.35 : 400 / 360,
          backgroundColor: "#100f12",
          borderRadius: 16,
          overflow: "hidden",
        }}
      >
        {!clip ? (
          <Rig x={x} n={n} side={angle} zoom={zoom} />
        ) : (
          <View
            style={{
              position: "absolute",
              width: zoom ? "160%" : "100%",
              height: zoom ? "160%" : "100%",
              left: zoom ? "-30%" : 0,
              top: zoom ? "-30%" : 0,
              overflow: "hidden",
            }}
          >
            <Image
              resizeMode="stretch"
              source={clip[angle]}
              style={{
                position: "absolute",
                width: "400%",
                height: "500%",
                left: `${(-frame % 4) * 100}%`,
                top: `${-Math.floor(frame / 4) * 100}%`,
              }}
            />
          </View>
        )}
      </View>
      {!play && (
        <View style={s.between}>
          <Tap
            label={t("Quadro anterior|Previous frame")}
            go={() => step((v) => (Math.round(v) + 37) % 38)}
          >
            <I n="skip-back" />
          </Tap>
          <View
            style={{
              flex: 1,
              height: 4,
              backgroundColor: "#7775",
              borderRadius: 4,
            }}
          >
            <View
              style={{
                height: 4,
                width: `${(n / 38) * 100}%`,
                backgroundColor: coral,
              }}
            />
          </View>
          <Tap
            label={t("Próximo quadro|Next frame")}
            go={() => step((v) => (Math.round(v) + 1) % 38)}
          >
            <I n="skip-forward" />
          </Tap>
        </View>
      )}
      <View style={[s.between, { flexWrap: "wrap", gap: 5 }]}>
        <Tap
          label={play ? t("Pausar|Pause") : t("Ver movimento|Play motion")}
          go={() => set(!play)}
        >
          <View style={s.row}>
            <I n={play ? "pause-circle" : "play-circle"} on />
            <T size={13}>
              {play ? t("Pausar|Pause") : t("Ver movimento|Play motion")}
            </T>
          </View>
        </Tap>
        <Chip
          v={speed + "×"}
          on={false}
          go={() => rate(speed === 1 ? 0.5 : 1)}
        />
        {(!clip || clip.length > 1) && (
          <Tap label={t("Ângulo|Angle")} go={() => turn(1 - angle)}>
            <I n="rotate-cw" />
          </Tap>
        )}
        <Tap label="Zoom" go={() => scale(!zoom)}>
          <I n={zoom ? "zoom-out" : "zoom-in"} />
        </Tap>
        <Tap label={t("Tela cheia|Full screen")} go={() => open(!full)}>
          <I n={full ? "minimize" : "maximize"} />
        </Tap>
      </View>
    </View>
  );
  return full ? (
    <Modal visible onRequestClose={() => open(false)}>
      <SafeAreaView style={{ flex: 1, backgroundColor: bg }}>
        <ScrollView contentContainerStyle={{ padding: 24 }}>
          <H v={x.name} />
          {content}
          <B v="Voltar|Back" go={() => open(false)} />
        </ScrollView>
      </SafeAreaView>
    </Modal>
  ) : (
    content
  );
}
export function Info({ x }: { x: Exercise }) {
  const { s, coral } = usePalette();

  const { d, p, t, all } = useApp(),
    details = guide(x),
    sec = support[x.id] || details.secondary;
  return (
    <View style={s.box}>
      <Sub v={desc(x, t) + " · " + t(modes[x.mode || 0])} />
      {x.id.startsWith("rf-") ? (
        <>
          <Sub v={levels[details.level]} />
          <T>{t(tips[x.id] || details.tip)}</T>
          <Sub v={details.error} />
        </>
      ) : (
        <T>{x.tip}</T>
      )}
      {sec.length > 0 && (
        <Sub
          v={
            t("Também trabalha · |Also works · ") +
            sec.map((i) => t(groups[i])).join(", ")
          }
        />
      )}
      <Sub
        v={
          t("Alternativas do grupo · |Same group · ") +
          all
            .filter((z) => z.g === x.g && z.id !== x.id)
            .slice(0, 3)
            .map((z) => t(z.name))
            .join(", ")
        }
      />
      <T color={coral}>
        {t("Recorde|Best")} · {weight(record(d.history, x.id), p)} {unit(p)}
      </T>
      {d.history
        .filter((w) => w.items.some((i) => i.id === x.id))
        .slice(0, 4)
        .map((w) => (
          <Sub
            key={w.id}
            v={
              fmt(w.end) +
              "   " +
              w.items
                .filter((i) => i.id === x.id)
                .flatMap(done)
                .map((e) => weight(+e.kg, p) + " × " + e.reps)
                .join("  /  ")
            }
          />
        ))}
    </View>
  );
}
export function Picker({
  choose,
  group = -1,
  selected = [],
}: {
  choose: (x: Exercise) => void;
  group?: number;
  selected?: string[];
}) {
  const { s, coral } = usePalette();

  const { d, save, t, all, p } = useApp(),
    [query, q] = useState(""),
    [g, G] = useState(group),
    [e, E] = useState(-1),
    [tab, F] = useState(0),
    [limit, L] = useState(16),
    [custom, C] = useState(false),
    [mode, M] = useState(0),
    [tip, A] = useState(""),
    [level, Z] = useState(0);
  const norm = (s: string) =>
    s
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
  const list = all.filter(
    (x) =>
      (!level || guide(x).level === level - 1) &&
      (g < 0 || x.g === g) &&
      (e < 0 || x.e === e) &&
      norm(x.name).includes(norm(query)) &&
      (!tab ||
        (tab === 1
          ? d.favorites.includes(x.id)
          : tab === 2
            ? d.history
                .slice(0, 5)
                .some((w) => w.items.some((i) => i.id === x.id))
            : p.equipment.includes(x.e))),
  );
  return (
    <View style={s.block}>
      <Field v="Buscar exercício|Find exercise" x={query} set={q} />
      <Choices
        inline
        list={["Todos|All", ...groups]}
        value={g + 1}
        set={(i) => G(i - 1)}
      />
      <Choices
        inline
        list={["Equipamento|Equipment", ...gear]}
        value={e + 1}
        set={(i) => E(i - 1)}
      />
      <Choices inline list={["Nível|Level", ...levels]} value={level} set={Z} />
      <Choices
        inline
        list={[
          "Catálogo|Catalog",
          "Favoritos|Favorites",
          "Recentes|Recent",
          "Meu equipamento|My gear",
        ]}
        value={tab}
        set={F}
      />
      <View style={s.between}>
        <Sub v={list.length + " " + t("exercícios|exercises")} />
        <Chip v="+ Personalizado|+ Custom" on={custom} go={() => C(!custom)} />
      </View>
      {custom && (
        <View style={s.box}>
          <Sub v="Use o nome da busca e escolha grupo e equipamento acima.|Enter the name in search and select a group and equipment above." />
          <Choices list={modes} value={mode} set={M} />
          <Field v="Instruções|Instructions" x={tip} set={A} />
          {!!query.trim() && g >= 0 && e >= 0 ? (
            <B
              v="Cadastrar|Create"
              go={() => {
                const x = { id: uid(), name: query.trim(), e, g, mode, tip };
                if (save({ custom: [x, ...d.custom] })) {
                  C(false);
                  F(0);
                  Z(0);
                }
              }}
            />
          ) : null}
        </View>
      )}
      {list.slice(0, limit).map((x) => (
        <View key={x.id} style={s.between}>
          <Tap flex go={() => choose(x)}>
            <View style={s.row}>
              <Thumb x={x} />
              <View style={s.fill}>
                <T color={selected.includes(x.id) ? coral : undefined}>
                  {t(x.name)}
                </T>
                <Sub v={desc(x, t)} />
              </View>
            </View>
          </Tap>
          <Tap
            label={t("Favoritar |Favorite ") + t(x.name)}
            go={() => save({ favorites: toggle(d.favorites, x.id) })}
          >
            <I n="star" on={d.favorites.includes(x.id)} />
          </Tap>
        </View>
      ))}
      {list.length > limit && (
        <B soft v="Mostrar mais|Show more" go={() => L(limit + 25)} />
      )}
    </View>
  );
}
export function Catalog({ map }: { map: boolean }) {
  const { s } = usePalette();

  const { d, go, t, all, save, now, toast, arg, scroll } = useApp(),
    [g, G] = useState(0),
    [side, S] = useState(0),
    [heat, A] = useState(false),
    [id, X] = useState(arg),
    x = all.find((x) => x.id === id);
  const week = stats(
    d.history.filter((w) => w.end >= monday(now) && w.end <= now),
    all,
  ).body;
  const last = d.history.find((w) =>
    w.items.some((i) => all.find((x) => x.id === i.id)?.g === g),
  );
  if (x)
    return (
      <>
        <H v={x.name} />
        <Motion key={id} x={x} />
        <Info x={x} />
        <B v="Criar ficha|New plan" go={() => go("edit", "+" + id)} />
        <H small v="Adicionar à ficha|Add to plan" />
        {d.plans
          .filter((v) => !v.archived && !v.items.some((i) => i.id === id))
          .map((v) => (
            <Link
              key={v.id}
              v={v.name}
              go={() => {
                if (
                  save({
                    plans: d.plans.map((y) =>
                      y === v ? { ...v, items: [...v.items, target(id)] } : y,
                    ),
                  })
                )
                  toast("Adicionado|Added");
              }}
            />
          ))}
        <B
          soft
          v="Voltar à lista|Back to list"
          go={() => {
            X("");
            scroll();
          }}
        />
      </>
    );
  return (
    <>
      <H v={map ? "Mapa muscular|Muscle map" : "Biblioteca|Library"} />
      {map ? (
        <>
          <Choices
            list={["Frente|Front", "Costas|Back", "Atividade|Activity"]}
            value={[side, ...(heat ? [2] : [])]}
            set={(i) => (i === 2 ? A(!heat) : S(i))}
          />
          <Anatomy
            back={!!side}
            counts={heat ? week : undefined}
            g={heat ? -1 : g}
            pick={G}
          />
          {heat && (
            <Sub v="Séries na semana · cinza 0 / claro 1–4 / médio 5–9 / destaque 10+|Weekly sets · gray 0 / light 1–4 / medium 5–9 / accent 10+" />
          )}
          <Choices
            inline
            list={groups}
            value={g}
            set={(i) => {
              G(i);
              S(+[1, 4, 7, 8, 9, 11, 13].includes(i));
            }}
          />
          <H small v={groups[g]} />
          <Sub
            v={
              week[g] +
              t(
                " séries na semana · Último treino | sets this week · Last workout ",
              ) +
              (last ? fmt(last.end) : "—")
            }
          />
          {all
            .filter((x) => x.g === g)
            .map((x) => (
              <Tap
                key={x.id}
                go={() => {
                  X(x.id);
                  scroll();
                }}
              >
                <View style={s.row}>
                  <Thumb x={x} />
                  <View style={s.fill}>
                    <T>{t(x.name)}</T>
                    <Sub v={gear[x.e]} />
                  </View>
                  <I n="arrow-up-right" on />
                </View>
              </Tap>
            ))}
        </>
      ) : (
        <Picker
          choose={(x) => {
            X(x.id);
            scroll();
          }}
        />
      )}
    </>
  );
}
