import { PhotoEntry, Picture } from "./Journal";
import { useRef, useState } from "react";
import { Pressable, View } from "react-native";
import { groups, type Exercise } from "./catalog";
import * as device from "./device";
import {
  day,
  done,
  duration,
  monday,
  record,
  planFilters,
  shift,
  stats,
  validDay,
  type Session,
} from "./domain";
import { Anatomy } from "./Library";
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
  Link,
  Logo,
  pct,
  Sub,
  T,
  Tap,
  unit,
  useApp,
  Wave,
  weight,
} from "./ui";
function rewards(h: Session[], goal: number, all: Exercise[]) {
  const sorted = h.slice().reverse(),
    weekly = new Map<number, number>(),
    best = new Map<string, number>();
  let volume = 0,
    broken = 0,
    run = 0,
    longest = 0,
    prior = 0;
  const list = [
    ["Primeiro treino|First workout", 1],
    ["Ritmo|Rhythm", 5],
    ["Em movimento|In motion", 10],
    ["Disciplina|Discipline", 30],
    ["Meia centena|Half century", 50],
    ["Centenário|Century", 100],
    ["Uma tonelada|One tonne", 1000],
    ["Dez toneladas|Ten tonnes", 10000],
    ["Evolução|Progress", 10],
    ["Consistência|Consistency", 4],
    ["Constância|Commitment", 12],
  ] as const;
  const result = list.map(([title, max], i) => ({
    title,
    max,
    value: 0,
    date: 0,
    unit:
      i < 6
        ? "treinos|sessions"
        : i < 8
          ? "kg"
          : i === 8
            ? "recordes superados|broken records"
            : "semanas na meta|weeks on target",
  }));
  sorted.forEach((w, k) => {
    volume += stats([w], all).volume;
    const m = monday(w.end),
      n = (weekly.get(m) || 0) + 1;
    weekly.set(m, n);
    if (n === goal) {
      run = shift(prior, 7) === m ? run + 1 : 1;
      prior = m;
      longest = Math.max(run, longest);
    }
    for (const i of w.items) {
      const load = Math.max(0, ...done(i).map((e) => +e.kg)),
        v = best.get(i.id) || 0;
      if (load > v) {
        if (v) broken++;
        best.set(i.id, load);
      }
    }
    result.forEach((r, i) => {
      r.value = i < 6 ? k + 1 : i < 8 ? volume : i === 8 ? broken : longest;
      if (!r.date && r.value >= r.max) r.date = w.end;
    });
  });
  return result;
}
export function Medals() {
  const { s, line, coral } = usePalette();

  const { d, p, t, all } = useApp(),
    list = rewards(d.history, p.goal, all);
  return (
    <>
      <H v="Conquistas|Achievements" />
      <Sub v={list.filter((x) => x.date).length + " / " + list.length} />
      {list.map((x) => (
        <View key={x.title} style={s.box}>
          <View style={s.row}>
            <I n={x.date ? "award" : "lock"} on={!!x.date} />
            <H small v={x.title} />
          </View>
          <Sub
            v={
              (x.date
                ? new Date(x.date).toLocaleDateString() + "   ·   "
                : Math.floor(x.value) + " / ") +
              x.max +
              " " +
              t(x.unit)
            }
          />
          <View style={{ height: 4, backgroundColor: line }}>
            <View
              style={{
                height: 4,
                width: `${Math.min(100, (x.value / x.max) * 100)}%`,
                backgroundColor: coral,
              }}
            />
          </View>
        </View>
      ))}
    </>
  );
}
export function Progress() {
  const { s, coral, muted, line } = usePalette();

  const { d, p, t, all, now, go, ex } = useApp();
  const [metric, M] = useState(0),
    [range, R] = useState(0),
    [index, J] = useState(-1),
    [group, G] = useState(0),
    [exercise, E] = useState(0),
    [q, Q] = useState(""),
    [from, F] = useState(""),
    [to, U] = useState("");
  const plans = planFilters(d.plans, d.history),
    ids = [...new Set(d.history.flatMap((x) => x.items.map((y) => y.id)))];
  const id = ids[exercise - 1],
    planId = plans[group - 1]?.id;
  const base = d.history
    .filter((w) => !planId || planId === w.plan)
    .map((w) => (id ? { ...w, items: w.items.filter((i) => i.id === id) } : w))
    .filter((w) => w.items.length);
  const earliest = Math.min(
    base.at(-1)?.end ?? now,
    +new Date((d.weights.at(-1)?.day || day(now)) + "T00:00:00"),
  );
  const date = (s: string, fallback: number) =>
    !s ? fallback : validDay(s) ? +new Date(s + "T00:00:00") : NaN;
  const start =
    range === 0
      ? shift(monday(now), -35)
      : range === 6
        ? shift(earliest)
        : range === 7
          ? date(from, shift(earliest))
          : shift(now, 1 - [0, 7, 30, 90, 180, 365][range]);
  const end = range === 7 ? shift(date(to, now), 1) : shift(now, 1);
  const bad = range === 7 && !(end > start);
  const length = bad
      ? 1
      : Math.max(1, Math.round((end - start) / 86400000)),
    size = range === 0 ? 7 : Math.ceil(length / 7),
    n = Math.ceil(length / size);
  const filter = (lo: number, hi: number) =>
    base.filter((w) => w.end >= lo && w.end < hi);
  const values = bad ? [] : filter(start, end),
    sum = stats(values, all),
    prev = bad ? stats([], all) : stats(filter(shift(start, -length), start), all);
  const data = bad
    ? [{ label: "—", v: null as number | null }]
    : Array.from({ length: n }, (_, i) => {
    const lo = shift(start, i * size),
      hi = Math.min(shift(lo, size), end),
      v = stats(filter(lo, hi), all),
      mass = d.weights.find((x) => x.day >= day(lo) && x.day < day(hi))?.kg;
    return {
      label: fmt(lo),
      v: [
        weight(v.volume, p),
        v.sets,
        v.workouts,
        weight(v.best, p),
        v.reps,
        Math.round(v.time / 60000),
        mass === undefined ? null : weight(mass, p),
      ][metric],
    };
  });
  const max = Math.max(...data.map((x) => x.v ?? 0), 1),
    sel = index >= 0 && index < n ? index : n - 1;
  const totals = new Map<number, number>();
  for (const session of values) {
    const m = monday(session.end);
    totals.set(m, (totals.get(m) || 0) + stats([session], all).volume);
  }
  const rows = values.filter((w) =>
    [w.name, ...w.items.map((i) => t(ex(i.id).name))]
      .join(" ")
      .toLowerCase()
      .includes(q.toLowerCase()),
  );
  return (
    <>
      <View style={s.between}>
        <H v="Evolução|Progress" />
        <Tap label={t("Calendário|Calendar")} go={() => go("calendar")}>
          <I n="calendar" on />
        </Tap>
      </View>
      <Choices
        inline
        list={[
          "6 semanas|6 weeks",
          "7d",
          "30d",
          "90d",
          "180d",
          "365d",
          "Tudo|All",
          "Datas|Dates",
        ]}
        value={range}
        set={(i) => {
          R(i);
          J(-1);
        }}
      />
      {range === 7 && (
        <>
          <Field v="De (AAAA-MM-DD)|From (YYYY-MM-DD)" x={from} set={F} />
          <Field v="Até (AAAA-MM-DD)|To (YYYY-MM-DD)" x={to} set={U} />
          {bad && (
            <T color={coral}>{t("Período inválido|Invalid period")}</T>
          )}
        </>
      )}
      {metric !== 6 && (
        <>
          <Choices
            inline
            list={["Todas as fichas|All plans", ...plans.map((x) => x.label)]}
            value={group}
            set={G}
          />
          <Choices
            inline
            list={[
              "Todos os exercícios|All exercises",
              ...ids.map((a) => ex(a).name),
            ]}
            value={exercise}
            set={E}
          />
        </>
      )}
      <View style={s.box}>
        <Choices
          inline
          list={[
            "Volume",
            "Séries|Sets",
            "Treinos|Workouts",
            "Carga máxima|Max load",
            "Reps",
            "Minutos|Minutes",
            "Peso corporal|Body weight",
          ]}
          value={metric}
          set={(i) => {
            M(i);
            J(-1);
            if (i === 6) {
              G(0);
              E(0);
            }
          }}
        />
        <View style={s.between}>
          <T bold size={26}>
            {data[sel].v ?? t("Sem registro|No entry")}
            {data[sel].v !== null && [0, 3, 6].includes(metric)
              ? " " + unit(p)
              : ""}
          </T>
          <Sub v={data[sel].label} />
        </View>
        <View style={{ flexDirection: "row" }}>
          {data.map(({ label, v }, i) => (
            <Pressable
              key={i}
              accessibilityRole="button"
              accessibilityLabel={
                label + " · " + (v ?? t("Sem registro|No entry"))
              }
              onPress={() => J(i)}
              style={{
                height: 132,
                flex: 1,
                alignItems: "center",
                gap: 10,
                justifyContent: "flex-end",
              }}
            >
              <View
                style={{
                  backgroundColor: sel === i ? coral : v ? muted : line,
                  borderRadius: 6,
                  width: "54%",
                  height: v === null ? 0 : Math.max(3, (96 * v) / max),
                }}
              />
              <T size={10}>{label}</T>
            </Pressable>
          ))}
        </View>
        {metric !== 6 && (
          <Sub
            v={
              t("Volume total · |Total volume · ") +
              weight(sum.volume, p) +
              " " +
              unit(p) +
              "  /  " +
              pct(sum.volume, prev.volume) +
              t(" vs. período anterior| vs. prior period")
            }
          />
        )}
      </View>
      <Link
        v="Conquistas|Achievements"
        n="award"
        info={d.history.length + t(" treinos concluídos| completed workouts")}
        go={() => go("medals")}
      />
      <H small v="Distribuição por grupo|Sets by muscle" />
      {sum.body.map((v, i) =>
        v ? (
          <View style={s.between} key={i}>
            <T>{t(groups[i])}</T>
            <View style={{ width: "42%" }}>
              <View
                style={{
                  backgroundColor: coral,
                  height: 5,
                  width: `${(100 * v) / Math.max(...sum.body)}%`,
                }}
              />
            </View>
            <T>{v}</T>
          </View>
        ) : null,
      )}
      <H small v="Recordes do período|Period records" />
      <Sub
        v={
          t("Maior sessão · |Best session · ") +
          weight(Math.max(0, ...values.map((w) => stats([w], all).volume)), p) +
          " " +
          unit(p)
        }
      />
      <Sub
        v={
          t("Maior série · |Best set · ") + weight(sum.peak, p) + " " + unit(p)
        }
      />
      <Sub
        v={
          t("Maior semana · |Best week · ") +
          weight(Math.max(0, ...totals.values()), p) +
          " " +
          unit(p)
        }
      />
      <Sub
        v={
          t("Duração média · |Average time · ") +
          clock(sum.time / 1000 / Math.max(1, sum.workouts))
        }
      />
      {ids.map((a) => {
        const rows = values.flatMap((w) =>
            w.items.filter((x) => x.id === a).flatMap(done),
          ),
          best = record(values, a);
        return rows.length ? (
          <View key={a} style={s.between}>
            <T>{t(ex(a).name)}</T>
            <T color={coral}>
              {weight(best, p)} {unit(p)} ×{" "}
              {Math.max(
                ...rows.filter((e) => +e.kg === best).map((e) => +e.reps),
              )}
            </T>
          </View>
        ) : null;
      })}
      <H small v="Histórico|History" />
      <Field v="Buscar no histórico|Search history" x={q} set={Q} />
      {!rows.length && (
        <Sub v="Sem treinos neste período.|No sessions in this period." />
      )}
      {rows.map((w) => (
        <Link
          key={w.id}
          v={t("Treino |Workout ") + w.name}
          info={
            day(w.end) +
            "   ·   " +
            weight(stats([w], all).volume, p) +
            " " +
            unit(p)
          }
          go={() => go("summary", w.id)}
        />
      ))}
    </>
  );
}
export function Summary({ story }: { story: boolean }) {
  const { panel, coral, s } = usePalette();

  const { d, p, t, go, ex, save, arg, all, ask, run } = useApp(),
    ref = useRef<View>(null),
    [theme, S] = useState(0),
    [photo, showPhoto] = useState(false),
    [ready, loaded] = useState(false),
    [hidden, A] = useState(false);
  const idx = d.history.findIndex((x) => x.id === arg),
    w = d.history[idx];
  if (!w) return null;
  const words = (n: number, a: string, b: string) =>
      n + " " + t(n === 1 ? a : b),
    countText =
      words(
        stats([w], all).count,
        "exercício|exercise",
        "exercícios|exercises",
      ) +
      " · " +
      words(stats([w], all).sets, "série|set", "séries|sets");
  const old = d.history.slice(idx + 1),
    prev = old.find((x) => x.plan === w.plan),
    v = stats([w], all),
    total = weight(v.volume, p) + " " + unit(p),
    time = clock(duration(w) / 1000),
    week = d.history.filter(
      (x) => x.end <= w.end && monday(x.end) === monday(w.end),
    ).length;
  if (story)
    return (
      <>
        <H v="Compartilhar|Share" />
        {!!w.picture && (
          <Chip
            v="Incluir foto do diário|Include journal photo"
            on={photo}
            go={() => {
              loaded(false);
              showPhoto(!photo);
            }}
          />
        )}
        {!photo && (
          <Choices list={["Ember", "Pulse", "Drift"]} value={theme} set={S} />
        )}
        <View
          ref={ref}
          collapsable={false}
          style={{
            alignSelf: "center",
            width: "100%",
            maxWidth: 330,
            aspectRatio: 9 / 16,
            backgroundColor: panel,
            padding: 20,
            justifyContent: "space-between",
          }}
        >
          <Logo />
          {photo && w.picture ? (
            <View style={{ width: "100%", height: "45%", overflow: "hidden" }}>
              <Picture id={w.picture} onReady={loaded} />
            </View>
          ) : (
            <Wave i={theme} />
          )}
          <T size={29} bold>
            {t("Treino |Workout ")}
            {w.name.slice(0, 12)}
          </T>
          <T color={coral} size={28}>
            {hidden ? day(w.end) : total}
          </T>
          <T>{countText}</T>
          <T>{time}</T>
        </View>
        <Chip v="Ocultar carga|Hide load" on={hidden} go={() => A(!hidden)} />
        <B
          v="Exportar PNG|Export PNG"
          go={() =>
            run(async () => {
              if (photo && !ready) throw Error();
              await device.story(ref);
            })
          }
        />
      </>
    );
  return (
    <>
      <H v="Treino concluído|Workout complete" />
      <T size={20}>
        {w.name} · {day(w.end)}
      </T>
      <PhotoEntry w={w} />
      <View style={s.box}>
        <View style={s.between}>
          <T bold size={27}>
            {total}
          </T>
          <T color={coral}>{time}</T>
        </View>
        <T>
          {countText} · {v.reps} reps
        </T>
        <Sub
          v={
            t("Descanso · |Rest · ") +
            clock(w.rested / 1000) +
            "    " +
            t("Ativo · |Active · ") +
            clock(Math.max(0, duration(w) - w.rested) / 1000)
          }
        />
        {!!prev && (
          <T color={coral}>
            {pct(v.volume, stats([prev], all).volume)}{" "}
            {t("vs. ficha anterior|vs. previous session")}
          </T>
        )}
        <T>
          {week} / {p.goal} {t("treinos na semana|workouts this week")}
        </T>
        {!!w.rating && (
          <Sub v={t("Dificuldade · |Difficulty · ") + w.rating + "/5"} />
        )}
        {!!w.note && <T>{w.note}</T>}
      </View>
      {rewards([w, ...old], p.goal, all)
        .filter((r) => r.date === w.end)
        .map((r) => (
          <Link key={r.title} v={r.title} n="award" go={() => go("medals")} />
        ))}
      <View style={[s.row, { justifyContent: "space-evenly" }]}>
        <Anatomy counts={v.body} size={0.55} />
        <Anatomy back counts={v.body} size={0.55} />
      </View>
      {w.items.map((i) => {
        const prior = record(old, i.id),
          best = record([w], i.id),
          x = ex(i.id);
        return (
          <View key={i.id} style={s.box}>
            <H small v={x.name} />
            <Sub
              v={
                t(groups[x.g]) +
                " · " +
                weight(stats([{ ...w, items: [i] }], all).volume, p) +
                " " +
                unit(p)
              }
            />
            {done(i).map((e, k) => (
              <T key={k}>
                {weight(+e.kg, p)} {unit(p)} × {e.reps}{" "}
                {["reps", "s", "m"][x.mode || 0]}
                {e.rpe ? " · RPE " + e.rpe : ""}
                {e.rir ? " · RIR " + e.rir : ""}
              </T>
            ))}
            {!!i.note && <Sub v={i.note} />}
            {best > prior && (
              <T color={coral}>
                {t(
                  prior
                    ? "Novo recorde|New record"
                    : "Primeira marca|First mark",
                )}{" "}
                · {weight(best, p)} {unit(p)}{" "}
                {prior > 0
                  ? t("antes |previously ") + weight(prior, p) + " " + unit(p)
                  : ""}
              </T>
            )}
          </View>
        );
      })}
      {idx === 0 &&
        !!d.plans.find((a) => a.id === d.selected && !a.archived) && (
          <Sub
            v={
              t("Próxima ficha · |Next plan · ") +
              d.plans.find((a) => a.id === d.selected)!.name
            }
          />
        )}
      <B v="Compartilhar|Share" go={() => go("story", arg)} />
      <B soft v="Voltar ao início|Home" go={() => go("home")} />
      <Link
        v="Editar treino|Edit workout"
        n="edit"
        go={() => go("session", arg)}
      />
      <Link
        v="Excluir treino|Delete workout"
        n="trash"
        go={() =>
          ask(
            "Excluir sessão do histórico?|Delete session from history?",
            () => {
              if (save({ history: d.history.filter((x) => x !== w) }))
                go("progress");
            },
          )
        }
      />
    </>
  );
}
