import {
  addPack,
  packSize,
  savePack,
  saveRecords,
  withPhotos,
  backup,
  restorePictures,
} from "./archive";
import { useState } from "react";
import { Image, View } from "react-native";
import { gear } from "./catalog";
import * as device from "./device";
import {
  day,
  decode,
  validateDates,
  done,
  initial,
  toggle,
  uid,
  type Profile,
} from "./domain";
import {
  usePalette,
  B,
  Chip,
  Choices,
  days,
  Field,
  H,
  kg,
  Link,
  Logo,
  Sub,
  T,
  Tap,
  unit,
  useApp,
  Wave,
  weight,
} from "./ui";
export function ProfilePage({ intro = false }: { intro?: boolean }) {
  const { s, coral } = usePalette();

  const { p, d, save, pref, go, run, t, ask, toast, now, ex, scroll } =
      useApp(),
    [packs, showPacks] = useState(false),
    [step, S] = useState(0),
    [mass, W] = useState(""),
    [arm, A] = useState(""),
    [waist, C] = useState("");
  const next = (custom = false) => {
    if (save({ ready: true })) go(custom ? "edit" : "home");
  };
  const form = [
    <View key="a" style={s.block}>
      <Field
        v="Como podemos te chamar?|Your name"
        x={p.name}
        set={(name) => pref({ name })}
      />
      <Sub v="Objetivo|Goal" />
      <Choices
        list={[
          "Força|Strength",
          "Hipertrofia|Muscle gain",
          "Condicionamento|Fitness",
          "Constância|Consistency",
        ]}
        value={p.aim}
        set={(aim) => pref({ aim })}
      />
      <Sub v="Experiência|Experience" />
      <Choices
        list={[
          "Iniciante|Beginner",
          "Intermediário|Intermediate",
          "Avançado|Advanced",
        ]}
        value={p.level}
        set={(level) => pref({ level })}
      />
    </View>,
    <View key="b" style={s.block}>
      <Sub v="Treinos por semana|Weekly workouts" />
      <Choices
        list={"1234567".split("")}
        value={p.goal - 1}
        set={(i) => pref({ goal: i + 1 })}
      />
      <Sub v="Onde você treina?|Where do you train?" />
      <Choices
        list={["Academia|Gym", "Casa|Home", "Ambos|Both"]}
        value={p.place}
        set={(place) => pref({ place })}
      />
      <Sub v="Equipamentos disponíveis|Available equipment" />
      <Choices
        list={gear}
        value={p.equipment}
        set={(i) => pref({ equipment: toggle(p.equipment, i) })}
      />
    </View>,
    <View key="c" style={s.block}>
      <Choices
        list={["kg", "lb"]}
        value={p.unit}
        set={(unit) => pref({ unit })}
      />
      <Sub v="Descanso automático em segundos|Automatic rest in seconds" />
      <Choices
        list={["Desligado|Off", "30", "60", "90", "120", "180"]}
        value={[0, 30, 60, 90, 120, 180].indexOf(p.rest)}
        set={(i) => pref({ rest: [0, 30, 60, 90, 120, 180][i] })}
      />
      <Field
        num
        v="Personalizar · 0–3600 s|Custom · 0–3600 s"
        x={String(p.rest)}
        set={(v) => pref({ rest: Math.min(3600, Math.floor(+v || 0)) })}
      />
    </View>,
  ];
  const lang = (
    <Choices
      list={["Português", "English"]}
      value={p.lang}
      set={(lang) => pref({ lang })}
    />
  );
  if (intro)
    return (
      <>
        <View style={s.between}>
          <Logo />
          <Tap go={() => next()}>
            <T>{t("Pular|Skip")}</T>
          </Tap>
        </View>
        <View style={s.row}>
          {[0, 1, 2].map((i) => (
            <View
              key={i}
              style={{
                height: 3,
                flex: 1,
                backgroundColor: step >= i ? coral : "#343137",
              }}
            />
          ))}
        </View>
        {!step && (
          <>
            <Wave />
            {lang}
          </>
        )}
        <H
          v={
            [
              "Seu treino, seu ritmo.|Train at your pace.",
              "Sua rotina|Your routine",
              "Últimos ajustes|Final touches",
            ][step]
          }
        />
        {!step && (
          <Sub v="Monte sua ficha, registre séries e acompanhe sua evolução. Sem conta, mesmo offline.|Build routines, track sets and follow progress. Offline, no account needed." />
        )}
        {form[step]}
        {step < 2 ? (
          <B
            v="Continuar|Continue"
            go={() => {
              S(step + 1);
              scroll();
            }}
          />
        ) : (
          <>
            <B
              v="Usar fichas A, B e C|Use plans A, B and C"
              go={() => next()}
            />
            <B soft v="Criar minha ficha|Build my plan" go={() => next(true)} />
          </>
        )}
        {step > 0 && <B soft v="Voltar|Back" go={() => S(step - 1)} />}
      </>
    );
  async function restore() {
    const raw = await device.pick();
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (parsed.kind === "photos") {
      ask(
        "Adicionar fotos aos treinos correspondentes? Fotos existentes serão mantidas.|Add photos to matching workouts? Existing photos are kept.",
        () =>
          run(async () => {
            const count = await addPack(d, parsed.entries, save);
            toast(t("Fotos adicionadas · |Photos added · ") + count);
          }),
      );
      return;
    }
    const data = decode(raw);
    validateDates(data);
    if (parsed.kind === "plan") {
      const row = data.plans[0];
      if (!row) throw Error();
      if (
        data.custom.some((x) =>
          d.custom.some(
            (y) =>
              y.id === x.id &&
              (x.name !== y.name ||
                x.mode !== y.mode ||
                x.g !== y.g ||
                x.e !== y.e),
          ),
        )
      )
        throw Error();
      const extra = data.custom.filter(
        (x) => !d.custom.some((y) => y.id === x.id),
      );
      if (
        save({
          plans: [...d.plans, { ...row, id: uid() }],
          custom: [...d.custom, ...extra],
        })
      )
        go("plans");
      return;
    }
    ask(
      "Substituir os dados locais por este backup?|Replace local data with this backup?",
      () =>
        run(async () => {
          await restorePictures(data, (v) =>
            save({ ...v, active: v.active, ready: true }),
          );
          {
            go("home");
            await device.reminders(data.p);
          }
        }),
    );
  }
  function csv() {
    const rows = d.history.flatMap((w) =>
      w.items.flatMap((i) =>
        done(i).map((e) => [
          day(w.end),
          w.name,
          t(ex(i.id).name),
          e.kg,
          e.reps,
          ["reps", "s", "m"][ex(i.id).mode || 0],
          e.rpe,
          e.rir,
        ]),
      ),
    );
    return device.send(
      "RepFlow.csv",
      "\ufeffDate,Plan,Exercise,kg,Value,Unit,RPE,RIR\n" +
        rows
          .map((r) =>
            r
              .map(
                (v) =>
                  '"' +
                  (/^[=+@\-\s]/.test(v) ? "'" : "") +
                  v.replaceAll('"', '""') +
                  '"',
              )
              .join(","),
          )
          .join("\n"),
    );
  }
  return (
    <>
      <H v="Perfil|Profile" />
      <View style={s.row}>
        {!!p.photo && (
          <Image
            source={{ uri: p.photo }}
            style={{ width: 70, height: 70, borderRadius: 35 }}
          />
        )}
        <Chip
          v="Foto do perfil|Profile photo"
          on={false}
          go={() =>
            run(async () => {
              const photo = await device.photo();
              if (photo) pref({ photo });
            })
          }
        />
        {!!p.photo && (
          <Chip v="Remover|Remove" on={false} go={() => pref({ photo: "" })} />
        )}
      </View>
      {lang}
      {form}
      <H small v="Aparência|Appearance" />
      <View style={s.box}>
        <Choices
          list={["Escuro|Dark", "Claro|Light"]}
          value={+p.light}
          set={(i) => pref({ light: !!i })}
        />
        <Sub v="Cor de destaque|Accent color" />
        <Choices
          list={["Coral", "Menta|Mint", "Lilás|Lilac", "Azul|Blue"]}
          value={p.accent}
          set={(accent) => pref({ accent })}
        />
      </View>
      <Link v="Notificações|Notifications" go={() => go("alerts")} />
      {(
        [
          ["autoplay", "HOLO automático|HOLO autoplay"],
          ["motion", "Transições|Transitions"],
          ["big", "Texto maior|Larger text"],
          ...(device.native
            ? [
                ["awake", "Manter tela ligada|Keep screen awake"],
                ["vibrate", "Vibração|Vibration"],
              ]
            : []),
        ] as [keyof Profile, string][]
      ).map(([k, v]) => (
        <Chip
          key={k}
          v={t(v) + (p[k] ? " ✓" : "")}
          on={!!p[k]}
          go={() => pref({ [k]: !p[k] })}
        />
      ))}
      <H small v="Medidas opcionais|Optional measurements" />
      <Field
        v="Altura (cm)|Height (cm)"
        num
        x={p.height}
        set={(height) => pref({ height })}
      />
      <Field v={t("Peso |Weight ") + unit(p)} x={mass} set={W} num />
      <Field v="Braço (cm)|Arm (cm)" x={arm} set={A} num />
      <Field v="Cintura (cm)|Waist (cm)" x={waist} set={C} num />
      <B
        soft
        v="Salvar medidas|Save measurements"
        go={() => {
          if (!(
            +mass > 0 &&
            +mass < 2000 &&
            Number.isFinite(+arm) &&
            Number.isFinite(+waist)
          ))
            return toast(
              "Confira o peso e as medidas.|Check weight and measurements.",
            );
          if (
            save({
              weights: [
                { day: day(now), kg: kg(+mass, p), arm, waist },
                ...d.weights.filter((x) => x.day !== day(now)),
              ],
            })
          )
            W("");
        }}
      />
      {d.weights.map((x) => (
        <Sub
          key={x.day}
          v={
            x.day +
            "   " +
            weight(x.kg, p) +
            " " +
            unit(p) +
            "   ·   " +
            (x.arm || "—") +
            " / " +
            (x.waist || "—") +
            " cm"
          }
        />
      ))}
      <H small v="Dados e privacidade|Data & privacy" />
      <Sub v="Backup de até 150 MB. Seus registros e fotos ficam neste dispositivo. Um backup contém dados pessoais em texto aberto. Guarde-o em local seguro antes de desinstalar, trocar de aparelho ou limpar o navegador.|Backup up to 150 MB. Records and photos stay on this device. Backups include unencrypted personal information. Keep a safe copy before uninstalling, switching devices or clearing the browser." />
      <B
        v="Exportar backup JSON|Export JSON backup"
        go={() => run(() => backup(d))}
      />
      <B
        soft
        v="Importar backup ou ficha|Import backup or plan"
        go={() => run(restore)}
      />
      <Chip
        v="Backup em partes|Split backup"
        on={packs}
        go={() => showPacks(!packs)}
      />
      {packs && (
        <View style={s.box}>
          <Sub v="Para diários grandes, salve os registros e cada lote de fotos. Ao restaurar, importe primeiro os registros e depois os lotes pelo mesmo botão de importação. O perfil está nos registros.|Save the records and each photo pack. Restore records first and then import each pack using the same import button. Profile included with records." />
          <B
            soft
            v="Salvar registros sem diário fotográfico|Save records without journal photos"
            go={() => run(() => saveRecords(d))}
          />
          {Array.from(
            { length: Math.ceil(withPhotos(d).length / packSize) },
            (_, i) => (
              <B
                key={i}
                soft
                v={t("Fotos · lote |Photos · pack ") + (i + 1)}
                go={() => run(() => savePack(d, i))}
              />
            ),
          )}
        </View>
      )}
      <B soft v="Exportar CSV|Export CSV" go={() => run(csv)} />
      <Link
        v="Apagar dados locais|Delete local data"
        n="trash"
        go={() =>
          ask(
            "Apagar permanentemente os treinos e o perfil?|Permanently erase workouts and profile?",
            () =>
              run(async () => {
                const a = initial();
                if (save({ ...a, active: undefined })) {
                  go("onboard");
                  await device.reminders(a.p);
                }
              }),
          )
        }
      />
      <Sub v="RepFlow · 1.3.0 · Offline" />
    </>
  );
}
export function Alerts() {
  const { p, run, t, save, toast, d } = useApp(),
    [q, Q] = useState(p);
  return (
    <>
      <H v="Notificações|Notifications" />
      {!!d.active && (
        <T>
          {t("Treino pendente · |Workout in progress · ")}
          {d.active.name}
        </T>
      )}
      {device.native ? (
        <>
          <Field
            v="Hora local (HH:MM)|Local time (HH:MM)"
            x={q.remind}
            set={(remind) => Q({ ...q, remind })}
          />
          <Choices
            list={days}
            value={q.days}
            set={(i) => Q({ ...q, days: toggle(q.days, i) })}
          />
          {(["alert", "weekly", "sound"] as const).map((k, i) => (
            <Chip
              key={k}
              v={
                [
                  "Fim do descanso|End of rest",
                  "Lembrete semanal no domingo|Sunday check-in",
                  "Som|Sound",
                ][i]
              }
              on={q[k]}
              go={() => Q({ ...q, [k]: !q[k] })}
            />
          ))}
          <B
            v="Salvar alertas|Save reminders"
            go={() =>
              run(async () => {
                if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(q.remind)) throw Error();
                await device.reminders(q);
                await device.alarm(d.active?.until || 0, q);
                if (save({ p: q })) toast("Salvo|Saved");
              })
            }
          />
        </>
      ) : (
        <Sub v="O cronômetro funciona com a página aberta. Alertas em segundo plano estão disponíveis apenas no aplicativo nativo.|Keep this page open for the timer. Background alerts require the native app." />
      )}
    </>
  );
}
