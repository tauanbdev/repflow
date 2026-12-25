import React, { useState } from "react";
import { Animated, PanResponder, View } from "react-native";
import { send } from "./device";
import {
  entry,
  initial,
  methods,
  plan,
  target,
  toggle,
  uid,
  valid,
  validRange,
  type Plan,
  type Target,
} from "./domain";
import { Picker } from "./Library";
import {
  usePalette,
  B,
  Chip,
  Choices,
  days,
  Field,
  H,
  I,
  kg as toKg,
  Link,
  Sub,
  T,
  Tap,
  unit,
  useApp,
  weight,
} from "./ui";
export function move<T>(list: T[], i: number, j: number) {
  const a = list.slice();
  a.splice(j, 0, ...a.splice(i, 1));
  return a;
}
export function Adjust({
  x,
  set,
}: {
  x: Target;
  set: (x: Partial<Target>) => void;
}) {
  const { s } = usePalette();

  const { p, t } = useApp();
  const [draft, setDraft] = useState<string>();
  return (
    <>
      <View style={s.between}>
        <Sub v="Séries|Sets" />
        <Chip on={false} v="−" go={() => set({ n: Math.max(1, x.n - 1) })} />
        <T>{x.n}</T>
        <Chip on={false} v="+" go={() => set({ n: Math.min(50, x.n + 1) })} />
      </View>
      <Field
        v="Meta por série|Target per set"
        x={x.range}
        set={(range) => set({ range })}
      />
      <Field
        v={t("Carga em |Load in ") + unit(p)}
        x={draft ?? (x.load ? String(weight(+x.load, p)) : "")}
        num
        set={(load) => {
          setDraft(load);
          set({ load: load && !isNaN(+load) ? String(toKg(+load, p)) : "" });
        }}
      />
      <Choices
        inline
        list={methods}
        value={x.method}
        set={(method) => set({ method })}
      />
      <Sub
        v={t("Descanso · |Rest · ") + (x.rest < 0 ? p.rest : x.rest) + "s"}
      />
      <Choices
        inline
        list={["Padrão|Default", "0", "30", "60", "90", "120", "180"]}
        value={[-1, 0, 30, 60, 90, 120, 180].indexOf(x.rest)}
        set={(i) => set({ rest: [-1, 0, 30, 60, 90, 120, 180][i] })}
      />
      <Field v="Nota|Note" x={x.note} set={(note) => set({ note })} />
    </>
  );
}
function Grip({ drop }: { drop: (steps: number) => void }) {
  const { t } = useApp();
  const y = React.useRef(new Animated.Value(0)).current;
  const responder = PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: () => true,
    onPanResponderMove: (_, gesture) => y.setValue(gesture.dy),
    onPanResponderRelease: (_, gesture) => {
      y.setValue(0);
      drop(gesture.dy);
    },
    onPanResponderTerminate: () => y.setValue(0),
  });
  return (
    <Animated.View
      {...responder.panHandlers}
      accessibilityLabel={t("Arrastar exercício|Drag exercise")}
      style={
        {
          paddingVertical: 12,
          paddingHorizontal: 5,
          transform: [{ translateY: y }],
          touchAction: "none",
        } as any
      }
    >
      <I n="menu" />
    </Animated.View>
  );
}
export function Edit() {
  const { s } = usePalette();

  const { d, save, ex, arg, go, t, toast } = useApp();
  const centers = React.useRef(new Map<string, number>()).current;
  const old = d.plans.find((x) => x.id === arg);
  const [a, A] = useState(
      () => old || plan("", arg.startsWith("+") ? [arg.slice(1)] : []),
    ),
    [open, O] = useState(-1),
    [picker, P] = useState(false);
  function patch(v: Partial<Plan>) {
    A({ ...a, ...v });
  }
  if (picker)
    return (
      <>
        <H v="Escolha exercícios|Select exercises" />
        <B
          v={t("Concluir seleção · |Done · ") + a.items.length}
          go={() => P(false)}
        />
        <Picker
          selected={a.items.map((x) => x.id)}
          choose={(x) =>
            patch({
              items: a.items.some((y) => y.id === x.id)
                ? a.items.filter((y) => y.id !== x.id)
                : [...a.items, target(x.id)],
            })
          }
        />
      </>
    );
  return (
    <>
      <H v={old ? "Editar ficha|Edit plan" : "Nova ficha|New plan"} />
      <Field
        v="Nome da ficha|Plan name"
        x={a.name}
        set={(name) => patch({ name })}
      />
      <Field
        v="Pasta ou ciclo|Folder or cycle"
        x={a.folder}
        set={(folder) => patch({ folder })}
      />
      <Choices
        list={days}
        value={a.days}
        set={(i) => patch({ days: toggle(a.days, i) })}
      />
      {a.items.length > 1 && open < 0 && (
        <Sub v="Arraste pelo ícone ☰ ou use as setas para reordenar.|Drag the handle ☰ or use arrows to reorder." />
      )}
      {a.items.map((x, i) => (
        <View
          key={x.id}
          style={s.box}
          onLayout={({ nativeEvent: { layout } }) =>
            centers.set(x.id, layout.y + layout.height / 2)
          }
        >
          <View style={s.between}>
            {open < 0 && a.items.length > 1 && (
              <Grip
                drop={(dy) => {
                  const center = centers.get(x.id);
                  if (center === undefined) return;
                  const distance = (j: number) =>
                    Math.abs(
                      (centers.get(a.items[j].id) ?? Infinity) - center - dy,
                    );
                  const dest = a.items.reduce(
                    (best, _, j) => (distance(j) < distance(best) ? j : best),
                    i,
                  );
                  if (dest !== i) patch({ items: move(a.items, i, dest) });
                }}
              />
            )}
            <Tap flex go={() => O(i === open ? -1 : i)}>
              <T bold>{t(ex(x.id).name)}</T>
              <Sub v={x.n + " × " + x.range + "  ·  " + t(methods[x.method])} />
            </Tap>
            {i > 0 && (
              <Tap
                label={t("Subir|Move up")}
                go={() => {
                  patch({ items: move(a.items, i, i - 1) });
                  O(-1);
                }}
              >
                <I n="arrow-up" />
              </Tap>
            )}
            {i < a.items.length - 1 && (
              <Tap
                label={t("Descer|Move down")}
                go={() => {
                  patch({ items: move(a.items, i, i + 1) });
                  O(-1);
                }}
              >
                <I n="arrow-down" />
              </Tap>
            )}
            <Tap
              label={t("Remover|Remove")}
              go={() => {
                patch({ items: a.items.filter((y) => y !== x) });
                O(-1);
              }}
            >
              <I n="x" />
            </Tap>
          </View>
          {open === i && (
            <Adjust
              key={x.id}
              x={x}
              set={(v) =>
                patch({
                  items: a.items.map((y) => (y === x ? { ...x, ...v } : y)),
                })
              }
            />
          )}
        </View>
      ))}
      <B
        soft
        v="+ Exercícios|+ Exercises"
        go={() => {
          P(true);
          O(-1);
        }}
      />
      {a.items.length > 0 && (
        <Sub v="Toque no nome para ajustar séries, metas e descanso.|Tap an exercise to adjust sets, targets and rest." />
      )}
      <B
        v="Salvar ficha|Save plan"
        go={() => {
          if (
            !a.items.length ||
            !a.name.trim() ||
            a.items.some(
              (x) =>
                !validRange(x.range) ||
                (x.load && !valid({ ...entry(), kg: x.load, reps: "1" })),
            )
          )
            return toast(
              "Confira nome, exercícios, metas e cargas.|Check name, exercises, targets and loads.",
            );
          if (
            save({
              plans: old
                ? d.plans.map((v) => (v === old ? a : v))
                : [...d.plans, a],
              selected: a.id,
            })
          )
            go("plans");
        }}
      />
    </>
  );
}
export function Plans() {
  const { s, coral } = usePalette();

  const { d, go, save, ex, t, launch, ask, run } = useApp(),
    [archive, A] = useState(false),
    [folder, F] = useState(0),
    [menu, M] = useState("");
  const folders = [...new Set(d.plans.map((p) => p.folder).filter(Boolean))];
  // The filtered folder may vanish (last plan deleted/archived): fall back
  // to "all" instead of silently showing an empty list.
  const folderIndex = folder > 0 && folder <= folders.length ? folder : 0;
  return (
    <>
      <H v="Meus treinos|My workouts" />
      <View style={s.row}>
        <B flex v="Criar treino|New plan" go={() => go("edit")} />
        <B
          flex
          soft
          v="Treino livre|Free workout"
          go={() => launch(plan(t("Livre|Free")))}
        />
      </View>
      <View style={s.between}>
        <Chip v="Biblioteca|Library" on={false} go={() => go("catalog")} />
        <Chip v="Mapa muscular|Muscle map" on={false} go={() => go("map")} />
      </View>
      <Choices
        list={["Ativas|Active", "Arquivadas|Archived"]}
        value={+archive}
        set={(i) => A(!!i)}
      />
      {folders.length > 0 && (
        <Choices
          inline
          list={["Todas|All", ...folders]}
          value={folderIndex}
          set={F}
        />
      )}
      {d.plans
        .filter(
          (p) =>
            p.archived === archive &&
            (!folderIndex || p.folder === folders[folderIndex - 1]),
        )
        .sort((a, b) => +b.star - +a.star)
        .map((p) => {
          const patch = (v: Partial<Plan>) =>
            save({ plans: d.plans.map((a) => (a === p ? { ...p, ...v } : a)) });
          return (
            <View key={p.id} style={s.box}>
              <View style={s.between}>
                <Tap flex go={() => go("edit", p.id)}>
                  <H small v={t("Treino |Workout ") + p.name} />
                </Tap>
                <Tap
                  label={t("Favorito|Favorite")}
                  go={() => patch({ star: !p.star })}
                >
                  <I n="star" on={p.star} />
                </Tap>
                <Tap
                  label={t("Opções|Options")}
                  go={() => M(menu === p.id ? "" : p.id)}
                >
                  <I n="more-horizontal" />
                </Tap>
              </View>
              {!!(p.folder || p.days.length) && (
                <T size={13} color={coral}>
                  {[p.folder, ...p.days.map((i) => t(days[i]))]
                    .filter(Boolean)
                    .join(" · ")}
                </T>
              )}
              <Sub v={p.items.map((x) => t(ex(x.id).name)).join(" · ")} />
              {menu === p.id && (
                <View style={s.wrap}>
                  <Chip
                    v="Duplicar|Duplicate"
                    on={false}
                    go={() =>
                      save({
                        plans: [
                          ...d.plans,
                          {
                            ...p,
                            id: uid(),
                            name: p.name.slice(0, 196) + " (2)",
                          },
                        ],
                      })
                    }
                  />
                  <Chip
                    v={archive ? "Restaurar|Restore" : "Arquivar|Archive"}
                    on={false}
                    go={() => patch({ archived: !archive })}
                  />
                  <Chip
                    v="Exportar|Export"
                    on={false}
                    go={() =>
                      run(() =>
                        send(
                          "Ficha.json",
                          JSON.stringify({
                            ...initial(),
                            plans: [p],
                            selected: p.id,
                            custom: d.custom.filter((x) =>
                              p.items.some((y) => y.id === x.id),
                            ),
                            kind: "plan",
                          }),
                        ),
                      )
                    }
                  />
                  <Chip
                    v="Excluir|Delete"
                    on={false}
                    go={() =>
                      ask("Excluir ficha?|Delete plan?", () => {
                        const plans = d.plans.filter((a) => a !== p);
                        save({
                          plans,
                          selected:
                            d.selected === p.id
                              ? (plans.find((a) => !a.archived)?.id ??
                                plans[0]?.id ??
                                "")
                              : d.selected,
                        });
                      })
                    }
                  />
                </View>
              )}
              <View style={s.between}>
                <Chip v="Editar|Edit" on={false} go={() => go("edit", p.id)} />
                {!archive && (
                  <Tap go={() => launch(p)}>
                    <T bold color={coral}>
                      {t("Iniciar treino →|Start workout →")}
                    </T>
                  </Tap>
                )}
              </View>
            </View>
          );
        })}
      <Link
        v="Calculadora de anilhas|Plate calculator"
        go={() => go("tools")}
      />
    </>
  );
}
