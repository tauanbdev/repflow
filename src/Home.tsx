import { Cover } from "./Library";
import { Picture, RecordRow } from "./Journal";
import { useState } from "react";
import { Image, View } from "react-native";
import { groups } from "./catalog";
import { day, monday, plan, shift, stats, weekday } from "./domain";
import {
  usePalette,
  B,
  Chip,
  Choices,
  days,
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
  weight,
} from "./ui";
export function Home() {
  const { s, muted, panel, line, coral, bg } = usePalette();

  const { d, p, t, go, all, launch, now, ex } = useApp();
  const options = d.plans.filter((a) => !a.archived),
    [id, X] = useState(""),
    [list, L] = useState(false);
  const start = monday(now),
    h = d.history.filter((w) => w.end >= start && w.end <= now),
    v = stats(h, all),
    old = stats(
      d.history.filter((w) => w.end >= shift(start, -7) && w.end < start),
      all,
    );
  const scheduled = options.filter((a) => a.days.includes(weekday(now))),
    a =
      options.find((x) => x.id === id) ||
      scheduled.find(
        (x) => !h.some((w) => day(w.end) === day(now) && w.plan === x.id),
      ) ||
      options.find((x) => x.id === d.selected) ||
      options[0];
  let streak = 0,
    check = start;
  if (h.length < p.goal) check = shift(start, -7);
  const completed = new Map<number, number>();
  for (const w of d.history) {
    if (w.end > now) continue;
    const m = monday(w.end);
    completed.set(m, (completed.get(m) || 0) + 1);
  }
  while ((completed.get(check) || 0) >= p.goal) {
    streak++;
    check = shift(check, -7);
  }
  const current = d.active || a;
  return (
    <>
      <View style={s.between}>
        <Logo />
        <View style={s.row}>
          <Tap label={t("Notificações|Notifications")} go={() => go("alerts")}>
            <I n="bell" />
          </Tap>
          <Tap label={t("Perfil|Profile")} go={() => go("profile")}>
            {p.photo ? (
              <Image
                source={{ uri: p.photo }}
                style={{ width: 34, height: 34, borderRadius: 17 }}
              />
            ) : (
              <I n="user" />
            )}
          </Tap>
        </View>
      </View>
      <View style={{ gap: 4 }}>
        <T color={muted}>
          {t("Olá|Hello")}
          {p.name ? ", " + p.name : ""} · {t(days[weekday(now)])}, {fmt(now)}
        </T>
        <H
          v={
            d.active
              ? "Treino em andamento|Workout in progress"
              : "Seu próximo treino|Your next workout"
          }
        />
      </View>
      {current ? (
        <View style={[s.box, { padding: 12, backgroundColor: panel }]}>
          <Cover
            ids={
              d.active
                ? d.active.items
                    .slice(d.active.index, d.active.index + 1)
                    .map((x) => x.id)
                : current.items.map((x) => x.id)
            }
          />
          <View style={{ paddingHorizontal: 6, gap: 6 }}>
            <View style={s.between}>
              <T bold size={26}>
                {t("Treino |Workout ")}
                {current.name}
              </T>
              {!d.active && (
                <Tap
                  label={t("Trocar treino|Change workout")}
                  go={() => L(!list)}
                >
                  <I n="repeat" on />
                </Tap>
              )}
            </View>
            <T>
              {[
                ...new Set(current.items.map((x) => t(groups[ex(x.id).g]))),
              ].join(" · ")}
            </T>
            <Sub
              v={
                current.items.length +
                t(" exercícios  ·  ≈ | exercises  ·  ≈ ") +
                Math.round(
                  current.items.reduce(
                    (n, x) => n + x.n * (45 + (x.rest < 0 ? p.rest : x.rest)),
                    0,
                  ) / 60,
                ) +
                " min"
              }
            />
          </View>
          {list && (
            <Choices
              list={options.map((x) => x.name)}
              value={options.indexOf(a)}
              set={(i) => {
                X(options[i].id);
                L(false);
              }}
            />
          )}
          <B
            v={
              d.active
                ? "Continuar treino|Resume workout"
                : "Iniciar treino|Start workout"
            }
            go={() => (d.active ? go("session") : launch(a))}
          />
        </View>
      ) : (
        <B v="Criar treino|New workout" go={() => go("edit")} />
      )}
      <Link
        v="Diário de treino|Workout journal"
        n="book-open"
        go={() => go("journal")}
      />
      <View style={s.between}>
        <H small v="Sua semana|This week" />
        <Tap go={() => go("calendar")}>
          <View style={s.row}>
            <T>
              {h.length} / {p.goal}
            </T>
            <I n="calendar" on />
          </View>
        </Tap>
      </View>
      <View style={{ height: 4, borderRadius: 5, backgroundColor: line }}>
        <View
          style={{
            width: `${Math.min(100, (h.length / p.goal) * 100)}%`,
            backgroundColor: coral,
            height: 4,
          }}
        />
      </View>
      <View style={s.between}>
        {days.map((name, i) => {
          const dt = shift(start, i),
            hit = h.some((w) => day(w.end) === day(dt)),
            today = weekday(now) === i;
          return (
            <Tap flex key={name} go={() => go("calendar", day(dt))}>
              <View
                style={[
                  s.center,
                  {
                    gap: 6,
                    paddingVertical: 7,

                    borderRadius: 12,
                    borderWidth: 1,
                    borderColor: today ? coral : bg,
                  },
                ]}
              >
                <T size={11} color={muted}>
                  {t(name)}
                </T>
                <T bold>{new Date(dt).getDate()}</T>
                <I
                  n={
                    hit
                      ? "check-circle"
                      : options.some((x) => x.days.includes(i))
                        ? "circle"
                        : "minus"
                  }
                  on={today || hit}
                />
              </View>
            </Tap>
          );
        })}
      </View>
      {h.length >= p.goal && (
        <T color={coral}>{t("Meta semanal alcançada!|Weekly goal reached!")}</T>
      )}
      <View style={s.row}>
        {[
          [
            weight(v.volume, p) + " " + unit(p),
            t("Volume semanal|Weekly volume"),
          ],
          [pct(v.volume, old.volume), t("vs. semana anterior|vs. last week")],
        ].map(([n, label]) => (
          <Tap key={label} flex go={() => go("progress")}>
            <View style={s.box}>
              <T size={20} bold>
                {n}
              </T>
              <Sub v={label} />
            </View>
          </Tap>
        ))}
      </View>
      {streak > 0 && (
        <Link
          n="award"
          v={t("Semanas seguidas na meta · |Weeks on target · ") + streak}
          go={() => go("medals")}
        />
      )}
      <Link v="Mapa muscular|Muscle map" go={() => go("map")} />
      {!!d.history.length && (
        <Link
          v="Último treino|Latest workout"
          info={d.history[0].name + "  ·  " + fmt(d.history[0].end)}
          go={() => go("summary", d.history[0].id)}
        />
      )}
      {!d.active && (
        <B
          soft
          v="+ Treino livre|+ Free workout"
          go={() => launch(plan(t("Livre|Free")))}
        />
      )}
    </>
  );
}
export function Calendar() {
  const { s, coral, tint, bg, muted } = usePalette();

  const { d, t, arg, now, go } = useApp(),
    [date, D] = useState(arg || day(now)),
    dt = new Date(date + "T12:00:00"),
    [m, setMonth] = useState(new Date(dt.getFullYear(), dt.getMonth(), 1)),
    start = monday(+m),
    month = d.history.filter(
      (w) => day(w.end).slice(0, 7) === day(+m).slice(0, 7),
    );
  function M(value: Date) {
    setMonth(value);
    D(day(+value));
  }
  return (
    <>
      <H v="Calendário|Calendar" />
      <Link
        v="Diário|Journal"
        info={
          month.length +
          t(" treinos · | workouts · ") +
          month.filter((w) => w.picture).length +
          t(" fotos| photos")
        }
        go={() => go("journal")}
      />
      <View style={s.between}>
        <Chip
          v="‹"
          on={false}
          go={() => M(new Date(m.getFullYear(), m.getMonth() - 1, 1))}
        />
        <T>
          {m.toLocaleDateString(t("pt-BR|en-US"), {
            month: "long",
            year: "numeric",
          })}
        </T>
        <Chip
          v="›"
          on={false}
          go={() => M(new Date(m.getFullYear(), m.getMonth() + 1, 1))}
        />
      </View>
      <View style={s.row}>
        {days.map((v) => (
          <View key={v} style={[s.fill, s.center]}>
            <Sub v={v} />
          </View>
        ))}
      </View>
      {Array.from({ length: 6 }, (_, r) => (
        <View key={r} style={s.row}>
          {days.map((v, k) => {
            const x = shift(start, r * 7 + k),
              hit = d.history.some((w) => day(w.end) === day(x)),
              pic = d.history.find(
                (w) => w.picture && day(w.end) === day(x),
              )?.picture;
            return (
              <Tap flex label={day(x)} key={v} go={() => D(day(x))}>
                {pic ? (
                  <View
                    style={{
                      height: 44,
                      borderRadius: 10,
                      overflow: "hidden",
                      borderWidth: day(x) === date ? 2 : 0,
                      borderColor: coral,
                    }}
                  >
                    <Picture small id={pic} />
                    <View
                      style={{
                        position: "absolute",
                        bottom: 0,
                        right: 0,
                        backgroundColor: "#000a",
                        paddingHorizontal: 3,
                        borderRadius: 4,
                      }}
                    >
                      <T color="#fff" size={12}>
                        {new Date(x).getDate()}
                      </T>
                    </View>
                  </View>
                ) : (
                  <View
                    style={[
                      s.center,
                      {
                        backgroundColor: day(x) === date ? tint : bg,
                        borderRadius: 11,
                        paddingVertical: 7,
                        borderWidth: hit ? 1 : 0,
                        borderColor: coral,
                      },
                    ]}
                  >
                    <T
                      bold={hit}
                      color={
                        hit
                          ? coral
                          : new Date(x).getMonth() === m.getMonth()
                            ? undefined
                            : muted
                      }
                    >
                      {new Date(x).getDate()}
                    </T>
                  </View>
                )}
              </Tap>
            );
          })}
        </View>
      ))}
      <H small v={date} />
      {d.history
        .filter((w) => day(w.end) === date)
        .map((w) => (
          <RecordRow key={w.id} w={w} />
        ))}
      <Sub
        v={
          d.plans
            .filter((x) => !x.archived && x.days.includes(weekday(+dt)))
            .map((x) => x.name)
            .join(" · ") || "Sem ficha agendada|No plan scheduled"
        }
      />
    </>
  );
}
export function Tools() {
  const { coral } = usePalette();

  const { p, t } = useApp(),
    [a, A] = useState(""),
    [b, Bb] = useState(p.unit ? "45" : "20"),
    [r, R] = useState(""),
    [w, W] = useState("");
  const plates = p.unit
    ? [45, 35, 25, 10, 5, 2.5]
    : [25, 20, 15, 10, 5, 2.5, 1.25, 0.5, 0.25];
  let left = (+a - +b) / 2;
  const result = plates
    .map((v) => {
      const n = Math.floor(left / v);
      left -= n * v;
      return n ? n + " × " + v : "";
    })
    .filter(Boolean);
  return (
    <>
      <H v="Anilhas por lado|Plates per side" />
      <Field num v={t("Carga total · |Total · ") + unit(p)} x={a} set={A} />
      <Field num v={t("Barra · |Bar · ") + unit(p)} x={b} set={Bb} />
      {+a >= +b && (
        <T color={coral}>
          {result.join("  +  ") || "0"} {unit(p)}
          {left > 0 ? " · " + t("Faltam |Missing ") + left.toFixed(2) : ""}
        </T>
      )}
      <H small v="1RM estimado · Epley|Estimated 1RM · Epley" />
      <Field num v={unit(p)} x={w} set={W} />
      <Field num v="Reps (1–10)" x={r} set={R} />
      {+r >= 1 && +r <= 10 && Number.isInteger(+r) && +w > 0 && (
        <T size={26}>
          {(+r === 1 ? +w : +w * (1 + +r / 30)).toFixed(1)} {unit(p)}
        </T>
      )}
    </>
  );
}
