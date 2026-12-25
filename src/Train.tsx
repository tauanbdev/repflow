import { PhotoEntry } from "./Journal";
import { useState } from "react";
import { View } from "react-native";
import Svg, { Circle } from "react-native-svg";
import { buzz } from "./device";
import {
  commit,
  setRest,
  progression,
  duration,
  entry,
  item,
  methods,
  modes,
  monday,
  previous,
  record,
  rest,
  seconds,
  settle,
  stats,
  target,
  valid,
  type Entry,
  type Item,
  type Session,
} from "./domain";
import { Info, Motion, Picker } from "./Library";
import { move } from "./Plans";
import {
  usePalette,
  B,
  Chip,
  Choices,
  clock,
  Field,
  fmt,
  H,
  I,
  kg,
  pct,
  Sub,
  T,
  Tap,
  unit,
  useApp,
  weight,
} from "./ui";
function Rest({ w, update }: { w: Session; update: (a: Session) => void }) {
  const { s, line, coral } = usePalette();

  const { now, t } = useApp(),
    n = seconds(w, now);
  if (!n)
    return (
      <Sub
        v={
          w.until
            ? "Descanso concluído|Rest complete"
            : "Descanso automático|Automatic rest"
        }
      />
    );
  return (
    <View style={s.box}>
      <View style={s.between}>
        <View style={s.center}>
          <Svg width={82} height={82}>
            <Circle
              cx={41}
              cy={41}
              r={38}
              stroke={line}
              strokeWidth={4}
              fill="none"
            />
            <Circle
              cx={41}
              cy={41}
              r={38}
              stroke={coral}
              strokeWidth={4}
              fill="none"
              strokeDasharray="239 239"
              strokeDashoffset={
                239 *
                (1 -
                  Math.min(1, n / Math.max(1, (w.until - w.restStart) / 1000)))
              }
              rotation={-90}
              origin="41,41"
            />
          </Svg>
          <View style={{ position: "absolute" }}>
            <T bold>{clock(n)}</T>
          </View>
        </View>
        <View style={s.fill}>
          <View style={s.between}>
            {[-15, 15].map((v) => (
              <Chip
                key={v}
                v={v > 0 ? "+15 s" : "−15 s"}
                on={false}
                go={() =>
                  update(
                    w.left
                      ? { ...w, left: Math.max(0, n + v) }
                      : rest(w, n + v),
                  )
                }
              />
            ))}
          </View>
          <View style={s.between}>
            <Tap
              go={() =>
                update(
                  w.left
                    ? rest(w, n)
                    : {
                        ...settle(w, Date.now()),
                        restOwner: w.restOwner,
                        left: n,
                      },
                )
              }
            >
              <T size={13}>
                {w.left ? t("Retomar|Resume") : t("Pausar|Pause")}
              </T>
            </Tap>
            <Tap go={() => update(rest(w, 0))}>
              <T color={coral}>{t("Pular|Skip")}</T>
            </Tap>
          </View>
        </View>
      </View>
    </View>
  );
}
export function Train() {
  const { s, coral, tint, line, muted } = usePalette();

  const { d, p, ex, save, arg, go, t, ask, now, toast, scroll, all, back } =
    useApp();
  const [minutes, setMinutes] = useState("");
  const [collapsed, K] = useState(false),
    [edit, E] = useState(() => d.history.find((w) => w.id === arg)),
    [view, V] = useState(""),
    [more, M] = useState(-1),
    [info, F] = useState(false),
    [draft, D] = useState<Record<string, string>>({});
  const w = edit || d.active;
  if (!w)
    return (
      <>
        <H v="Treino|Workout" />
        <Sub v="Nenhum treino em andamento ou sessão encontrada.|No workout in progress or session found." />
        <B v="Voltar|Back" go={back} />
      </>
    );
  const a = w,
    i = w.index,
    z = w.items[i],
    x = z && ex(z.id),
    history = edit ? d.history.filter((o) => o.end < a.end) : d.history;
  const past = z ? previous(history, z.id) : [],
    prev = past[0] || [],
    best = z ? record(history, z.id) : 0;
  const update = (v: Session, defer = false) => {
    if (edit) {
      E(v);
      return true;
    }
    return save({ active: { ...v, lastAction: Date.now() } }, defer);
  };
  const change = (v: Partial<Session>) => update({ ...a, ...v });
  const patch = (v: Partial<Item>, data: Partial<Session> = {}) =>
    change({
      ...data,
      items: a.items.map((o) => (o === z ? { ...z, ...v } : o)),
    });
  const set = (j: number, v: Partial<Entry>) =>
    update(
      {
        ...a,
        items: a.items.map((i) =>
          i === z
            ? {
                ...z,
                sets: z.sets.map((e, k) => (j === k ? { ...e, ...v } : e)),
              }
            : i,
        ),
      },
      true,
    );
  const open = (v = "") => {
    V(v);
    M(-1);
    F(false);
    scroll();
  };
  const jump = (index: number) => {
    K(false);
    change({ index });
    open();
    D({});
  };
  const prior = history.find((o) =>
      o.items.some((y) => y.id === z?.id && y.sets.some((e) => e.done)),
    ),
    total = stats([a], all),
    n = a.items.reduce((n, x) => n + x.sets.length, 0);
  const hint =
    !edit && z && !x.mode && !z.load && !z.method && !z.sets.some((e) => e.done)
      ? progression(z, past)
      : undefined;
  function mark(j: number) {
    const e = z.sets[j],
      val = { ...e, kg: e.kg || (x.mode || x.e === 0 ? "0" : "") };
    if (!e.done && (!valid(val) || (!val.kg && !!draft[x.id + "-" + j])))
      return toast(
        "Confira carga, repetições e esforço (0–10).|Check load, count and effort (0–10).",
      );
    const sets = z.sets.map((s, k) =>
      k === j ? { ...val, done: !e.done } : s,
    );
    const timer = edit
      ? a
      : setRest(a, z.id, j, e.done, z.rest === -1 ? p.rest : z.rest);
    if (
      !update({
        ...timer,
        items: a.items.map((o) => (o === z ? { ...o, sets } : o)),
      })
    )
      return;

    if (!edit && !e.done && p.vibrate) buzz(25);
    if (
      !edit &&
      !e.done &&
      +e.kg > best &&
      +e.kg > Math.max(0, ...z.sets.filter((y) => y.done).map((y) => +y.kg))
    )
      toast(best ? "Novo recorde!|New record!" : "Primeira marca!|First mark!");
    M(-1);
  }
  function finish() {
    try {
      const now = Date.now();
      if (
        minutes &&
        (!Number.isInteger(+minutes) || +minutes < 1 || +minutes > 1440)
      )
        return toast("Use de 1 a 1440 minutos.|Enter 1 to 1440 minutes.");
      const elapsed = +minutes * 60000;
      const corrected = minutes
        ? {
            ...settle(a, now),
            start: (a.end || now) - elapsed,
            idle: 0,
            rested: Math.min(elapsed, settle(a, now).rested),
          }
        : a;
      const data = commit(d, corrected, now);
      if (save(data)) {
        go("summary", a.id);
        if (
          !edit &&
          data.history.filter(
            (x) => x.end <= now && monday(x.end) === monday(now),
          ).length === p.goal
        )
          toast("Meta semanal alcançada!|Weekly goal reached!");
      }
    } catch {
      toast(
        "Conclua pelo menos uma série válida.|Complete at least one valid set.",
      );
    }
  }
  const discard = () =>
    ask(
      edit
        ? "Sair sem salvar?|Exit without saving?"
        : "Descartar este treino?|Discard this workout?",
      () => {
        if (edit) back();
        else if (save({ active: undefined })) go("home");
      },
    );
  if (view === "photo" && !edit)
    return (
      <>
        <H v="Foto do treino|Workout photo" />
        <Sub v={t("Treino |Workout ") + w.name} />
        <PhotoEntry w={w} active />
        <B soft v="Voltar ao treino|Back to workout" go={() => open()} />
      </>
    );
  if (w.paused && !edit)
    return (
      <>
        <H v="Treino pausado|Workout paused" />
        <T size={36}>{clock(duration(w) / 1000)}</T>
        <B
          v="Retomar treino|Resume workout"
          go={() => {
            const tm = Date.now();
            update({
              ...rest(a, a.left, tm),
              paused: 0,
              idle: a.idle + tm - a.paused,
            });
          }}
        />
        <B soft v="Foto do treino|Workout photo" go={() => open("photo")} />
        <B soft v="Descartar|Discard" go={discard} />
      </>
    );
  if (view === "finish")
    return (
      <>
        <H
          v={
            edit
              ? "Salvar alterações|Save changes"
              : "Encerrar treino|Finish workout"
          }
        />
        <Sub v="Apenas séries concluídas serão salvas.|Only completed sets will be saved." />
        <T>
          {total.sets} {t("séries|sets")} · {weight(total.volume, p)} {unit(p)}
        </T>
        <Sub
          v={
            t("Duração registrada · |Recorded time · ") +
            clock(duration(w, now) / 1000)
          }
        />
        <Field
          v="Corrigir duração em minutos (opcional)|Correct duration in minutes (optional)"
          x={minutes}
          set={setMinutes}
          num
        />
        <Field
          v="Anotações|Notes"
          x={a.note}
          set={(note) => update({ ...a, note }, true)}
        />
        <Sub v="Dificuldade · 1 a 5|Difficulty · 1 to 5" />
        <Choices
          list={["1", "2", "3", "4", "5"]}
          value={w.rating - 1}
          set={(i) => change({ rating: i + 1 })}
        />
        {total.sets > 0 && <B v="Confirmar|Confirm" go={finish} />}
        <B soft v="Voltar|Back" go={() => open()} />
        <B soft v="Descartar|Discard" go={discard} />
      </>
    );
  if (view === "add" || view === "swap" || (!z && view !== "list"))
    return (
      <>
        <H
          v={
            view === "swap"
              ? "Substituir|Replace"
              : "Adicionar exercício|Add exercise"
          }
        />
        <B
          soft
          v={z ? "Cancelar|Cancel" : "Encerrar|Finish"}
          go={() => open(z ? "" : "finish")}
        />
        <Picker
          group={view === "swap" ? x.g : -1}
          choose={(e) => {
            if (a.items.some((y) => y.id === e.id))
              return toast("Já está no treino.|Already included.");
            const b = item(target(e.id), history);
            const apply = () => {
              K(false);
              change({
                items:
                  view === "swap"
                    ? a.items.map((y) => (y === z ? b : y))
                    : [...a.items, b],
                index: view === "swap" ? i : a.items.length,
              });
              D({});
              open();
            };
            if (view === "swap" && z.sets.some((s) => s.done))
              ask(
                "Perder as séries deste exercício?|Discard sets for this exercise?",
                apply,
              );
            else apply();
          }}
        />
      </>
    );
  if (view === "list")
    return (
      <>
        <H v={w.name} />
        {w.items.map((o, k) => (
          <View key={k} style={s.between}>
            <Tap flex go={() => jump(k)}>
              <T>{t(ex(o.id).name)}</T>
              <Sub
                v={o.sets.filter((e) => e.done).length + " / " + o.sets.length}
              />
            </Tap>
            {k > 0 && (
              <Tap
                label={t("Subir|Move up")}
                go={() => {
                  const items = move(w.items, k, k - 1);
                  change({ items, index: items.indexOf(z) });
                }}
              >
                <I n="arrow-up" />
              </Tap>
            )}
            <Tap
              label={t("Excluir|Remove")}
              go={() =>
                ask(
                  "Remover exercício e séries?|Remove exercise and sets?",
                  () => {
                    D({});
                    K(false);
                    change({ items: a.items.filter((y) => y !== o), index: 0 });
                  },
                )
              }
            >
              <I n="trash-2" />
            </Tap>
          </View>
        ))}
        <B v="+ Exercício|+ Exercise" go={() => open("add")} />
        <B soft v="Encerrar|Finish" go={() => open("finish")} />
        {z && <B soft v="Voltar|Back" go={() => open()} />}
      </>
    );
  const next = z.sets.findIndex((s) => !s.done);
  return (
    <>
      <View style={s.between}>
        <Tap go={() => open("list")}>
          <View style={s.row}>
            <I n="list" />
            <T>
              {i + 1} / {w.items.length}
            </T>
          </View>
        </Tap>
        {!edit && (
          <Tap
            label={t("Pausar treino|Pause workout")}
            go={() => {
              const tm = Date.now();
              update({
                ...settle(a, tm),
                restOwner: a.restOwner,
                paused: tm,
                left: seconds(a, tm),
              });
            }}
          >
            <View style={s.row}>
              <I n="pause" />
              <T>{clock(duration(w, now) / 1000)}</T>
            </View>
          </Tap>
        )}
        <Tap go={() => open("finish")}>
          <T color={coral}>{t("Encerrar|Finish")}</T>
        </Tap>
      </View>
      {!edit && (
        <Tap label={t("Foto do treino|Workout photo")} go={() => open("photo")}>
          <View
            style={[
              s.row,
              {
                justifyContent: "center",
                borderRadius: 12,
                backgroundColor: tint,
              },
            ]}
          >
            <I n="camera" on />
            <T size={14}>
              {w.picture
                ? t("Ver foto do treino|View workout photo")
                : t("Foto do treino|Workout photo")}
            </T>
            {!!w.picture && <I n="check" on />}
          </View>
        </Tap>
      )}
      <View style={{ height: 4, backgroundColor: line }}>
        <View
          style={{
            backgroundColor: coral,
            width: `${(total.sets / n) * 100}%`,
            height: 4,
          }}
        />
      </View>
      <View style={s.between}>
        <H v={x.name} />
        <Tap label={t("Detalhes|Details")} go={() => F(!info)}>
          <I n="info" on={info} />
        </Tap>
      </View>
      {info && <Info x={x} />}
      {
        <>
          <Tap go={() => K(!collapsed)}>
            <View style={s.between}>
              <Sub
                v={
                  collapsed
                    ? "Mostrar demonstração|Show demo"
                    : "Ocultar demonstração|Hide demo"
                }
              />
              <I n={collapsed ? "chevron-down" : "chevron-up"} />
            </View>
          </Tap>
          {!collapsed && <Motion x={x} key={x.id} />}
        </>
      }
      {hint && (
        <View style={s.box}>
          <T bold>
            {t("Sugestão de carga|Suggested load")} · {weight(hint, p)}{" "}
            {unit(p)}
          </T>
          <Sub v="Você atingiu o topo da faixa nos dois últimos treinos. Se estiver confortável, experimente +2,5% nas séries normais.|Top of range reached twice. If comfortable, try +2.5% for regular sets." />
          <B
            soft
            v="Aplicar sugestão|Apply suggestion"
            go={() => {
              D({});
              patch({
                load: String(hint),
                sets: z.sets.map((e) =>
                  e.method ? e : { ...e, kg: String(hint) },
                ),
              });
            }}
          />
        </View>
      )}
      {!edit && <Rest w={w} update={update} />}
      {z.note !== "" && (
        <T color={coral} size={13}>
          {z.note}
        </T>
      )}
      <Sub
        v={
          t("Meta · |Target · ") +
          z.range +
          " " +
          t(modes[x.mode || 0]) +
          "  /  " +
          t(methods[z.method]) +
          (prev.length ? "  ·  " + fmt(prior!.end) : "")
        }
      />
      <View style={s.row}>
        <T size={12}>#</T>
        <View style={{ width: 74 }}>
          <Sub v="Anterior|Previous" />
        </View>
        <View style={s.fill}>
          <Sub v={unit(p)} />
        </View>
        <View style={s.fill}>
          <Sub v={["Reps", "s", "m"][x.mode || 0]} />
        </View>
        <I n="check" />
      </View>
      {z.sets.map((e, j) => {
        const id = x.id + "-" + j,
          old = prev[j];
        const load = (v: string) => {
          D({ ...draft, [id]: v });
          set(j, { kg: v && !isNaN(+v) ? String(kg(+v, p)) : "" });
        };
        return (
          <View key={id} style={{ gap: 5 }}>
            <View style={s.row}>
              <Tap
                label={t("Ajustar |Adjust ") + (j + 1)}
                go={() => M(more === j ? -1 : j)}
              >
                <T color={j === next ? coral : muted}>{j + 1}</T>
              </Tap>
              <Tap go={() => M(more === j ? -1 : j)}>
                <View style={{ width: 74 }}>
                  <T size={12} color={muted}>
                    {old ? weight(+old.kg, p) + " × " + old.reps : "—"}
                  </T>
                  {old && e.done && !x.mode && (
                    <T size={11} color={coral}>
                      {pct(+e.kg * +e.reps, +old.kg * +old.reps)}
                    </T>
                  )}
                </View>
              </Tap>
              {e.done ? (
                <>
                  <View style={s.fill}>
                    <T>{weight(+e.kg, p)}</T>
                  </View>
                  <View style={s.fill}>
                    <T>{e.reps}</T>
                  </View>
                </>
              ) : (
                <>
                  <Field
                    mini
                    num
                    v={unit(p) + " " + (j + 1)}
                    x={draft[id] ?? (e.kg ? String(weight(+e.kg, p)) : "")}
                    set={load}
                  />
                  <Field
                    mini
                    num
                    v={
                      (x.mode === 1
                        ? t("segundos |seconds ")
                        : x.mode === 2
                          ? t("metros |meters ")
                          : "reps ") +
                      (j + 1)
                    }
                    x={e.reps}
                    set={(reps) => set(j, { reps })}
                  />
                </>
              )}
              <Tap label={t("Série |Set ") + (j + 1)} go={() => mark(j)}>
                <I n={e.done ? "check-circle" : "circle"} on={e.done} />
              </Tap>
            </View>
            {old && e.done && (
              <Sub
                v={
                  t("Carga |Load ") +
                  pct(+e.kg, +old.kg) +
                  "    " +
                  t(modes[x.mode || 0]) +
                  " " +
                  pct(+e.reps, +old.reps)
                }
              />
            )}
            {more === j && !e.done && (
              <View style={s.box}>
                <View style={s.wrap}>
                  {[-2.5, 2.5].map((v) => (
                    <Chip
                      key={v}
                      v={(v > 0 ? "+" : "") + v}
                      on={false}
                      go={() => load(String(Math.max(0, weight(+e.kg, p) + v)))}
                    />
                  ))}
                  {j > 0 && (
                    <Chip
                      v="Copiar anterior|Copy last"
                      on={false}
                      go={() => {
                        D({});
                        set(j, { ...z.sets[j - 1], done: false });
                      }}
                    />
                  )}
                </View>
                <Choices
                  inline
                  list={methods}
                  value={e.method}
                  set={(method) => set(j, { method })}
                />
                <Field num v="RPE" x={e.rpe} set={(rpe) => set(j, { rpe })} />
                <Field num v="RIR" x={e.rir} set={(rir) => set(j, { rir })} />
              </View>
            )}
          </View>
        );
      })}
      {next >= 0 && <B v="Concluir série|Complete set" go={() => mark(next)} />}
      <View style={s.between}>
        <Chip
          v="+ Série|+ Set"
          on={false}
          go={() =>
            patch({ sets: [...z.sets, { ...entry(), method: z.method }] })
          }
        />
        {z.sets.length > 1 && !z.sets.at(-1)?.done && (
          <Chip
            v="Remover última|Remove last"
            on={false}
            go={() => {
              D({});
              patch({ sets: z.sets.slice(0, -1) });
            }}
          />
        )}
      </View>
      <Sub v="Toque no número da série para ajustar carga, método e esforço.|Tap a set number to change load, method and effort." />
      <B
        v={
          i + 1 === w.items.length
            ? "Finalizar treino|Finish workout"
            : "Próximo exercício →|Next exercise →"
        }
        go={() => (i + 1 === w.items.length ? open("finish") : jump(i + 1))}
      />
      {i > 0 && <B soft v="Anterior|Previous" go={() => jump(i - 1)} />}
      <Field
        v="Observações|Notes"
        x={z.note}
        set={(note) =>
          update(
            { ...a, items: a.items.map((y) => (y === z ? { ...y, note } : y)) },
            true,
          )
        }
      />
      <View style={s.between}>
        <Chip v="Substituir|Replace" on={false} go={() => open("swap")} />
        <Chip v="+ Exercício|+ Exercise" on={false} go={() => open("add")} />
      </View>
    </>
  );
}
