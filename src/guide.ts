import type { Exercise } from "./catalog.ts";
export const levels = [
  "Básico|Basic",
  "Intermediário|Intermediate",
  "Avançado|Advanced",
];
const patterns: Record<string, [string, string, number[]]> = {
  press: [
    "Empurre a carga à frente do peito e controle a volta.|Press away from the chest and control the return.",
    "Evite quicar a carga no peito.|Avoid bouncing off the chest.",
    [2, 4],
  ],
  fly: [
    "Aproxime os braços à frente do tronco num arco e volte.|Bring the arms together in an arc and return.",
    "Evite transformar o arco em um empurrão.|Avoid turning the arc into a press.",
    [2],
  ],
  push: [
    "Flexione os cotovelos e empurre o apoio para retornar.|Bend the elbows and push against the support to return.",
    "Evite perder o alinhamento do tronco.|Avoid losing torso alignment.",
    [2, 4],
  ],
  row: [
    "Puxe em direção ao tronco, levando os cotovelos para trás.|Pull toward your torso and draw your elbows back.",
    "Evite ganhar impulso balançando o tronco.|Avoid rocking the body for momentum.",
    [3, 2],
  ],
  pull: [
    "Aproxime o tronco da barra ou traga a alça à frente do peito.|Pull the torso toward the bar or the handle toward the chest.",
    "Evite puxar atrás da cabeça.|Avoid pulling behind the head.",
    [3, 10],
  ],
  pullover: [
    "Mova os braços em arco em direção ao tronco.|Move the arms toward your torso in an arc.",
    "Evite usar a lombar para aumentar o arco.|Avoid arching the lower back.",
    [0, 4],
  ],
  raise: [
    "Eleve os braços no plano da variação e retorne devagar.|Raise the arms along the selected path and lower slowly.",
    "Evite usar impulso das pernas.|Avoid leg drive.",
    [11],
  ],
  overhead: [
    "Leve a carga dos ombros para cima e controle a descida.|Press up from shoulder height and lower with control.",
    "Evite exagerar o arco da coluna.|Avoid excessive arching.",
    [4],
  ],
  curl: [
    "Flexione os cotovelos, depois estenda de forma controlada.|Bend the elbows and lower under control.",
    "Evite balançar o corpo para iniciar.|Avoid swinging to start the lift.",
    [10],
  ],
  triceps: [
    "Estenda os cotovelos contra a resistência e retorne.|Extend the elbows against resistance and return.",
    "Evite deslocar os ombros para completar a repetição.|Avoid shifting the shoulders to finish.",
    [],
  ],
  crunch: [
    "Aproxime costelas e pelve e retorne devagar.|Draw the ribs and pelvis closer and return slowly.",
    "Evite puxar a cabeça com as mãos.|Avoid pulling on the head.",
    [],
  ],
  brace: [
    "Estabilize o tronco enquanto mantém a posição ou alterna os membros.|Stabilize the trunk through the hold or alternating action.",
    "Evite perder a posição da pelve.|Avoid losing pelvic alignment.",
    [8],
  ],
  rotation: [
    "Controle o deslocamento do tronco e retorne ao centro.|Control torso movement and return to center.",
    "Evite movimentos bruscos.|Avoid jerking.",
    [],
  ],
  squat: [
    "Flexione joelhos e quadris, depois empurre o apoio para voltar.|Bend knees and hips and push the support away to return.",
    "Evite levantar os calcanhares.|Avoid lifting the heels.",
    [8, 7],
  ],
  knee: [
    "Estenda os joelhos contra a resistência e retorne devagar.|Extend the knees against resistance and return slowly.",
    "Evite lançar a carga.|Avoid kicking the load up.",
    [],
  ],
  hinge: [
    "Leve o quadril para trás e retorne com extensão do quadril.|Move the hips back and extend them to return.",
    "Evite arredondar o tronco para ampliar o alcance.|Avoid rounding the torso to reach farther.",
    [8, 13],
  ],
  ham: [
    "Flexione os joelhos e controle a extensão.|Bend the knees and control extension.",
    "Evite usar o balanço do quadril.|Avoid swinging the hips.",
    [9],
  ],
  glute: [
    "Estenda o quadril e retorne à posição inicial.|Extend the hip and return to the starting position.",
    "Evite compensar com a lombar.|Avoid compensating with the lower back.",
    [7],
  ],
  calf: [
    "Eleve e abaixe o calcanhar de forma controlada.|Raise and lower the heel under control.",
    "Evite saltar no ponto mais baixo.|Avoid bouncing at the bottom.",
    [],
  ],
  wrist: [
    "Execute a ação de punho ou antebraço mantendo o braço estável.|Perform the wrist or forearm action with the upper arm stable.",
    "Evite mover o ombro para gerar força.|Avoid using shoulder momentum.",
    [],
  ],
  grip: [
    "Mantenha a pegada pelo tempo ou distância registrados.|Maintain your grip for the recorded time or distance.",
    "Evite perder o controle da pegada.|Avoid losing control of the grip.",
    [11],
  ],
  shrug: [
    "Mova as escápulas e retorne com controle.|Move the shoulder blades and return under control.",
    "Evite projetar a cabeça à frente.|Avoid pushing the head forward.",
    [10],
  ],
  hip: [
    "Aproxime as pernas na adução ou afaste na abdução.|Bring the legs together in adduction or apart in abduction.",
    "Evite girar a pelve para ampliar o movimento.|Avoid rotating the pelvis to increase range.",
    [8],
  ],
  back: [
    "Controle a extensão do tronco ou do quadril até o alinhamento.|Control trunk or hip extension to alignment.",
    "Evite forçar o final da extensão.|Avoid forcing the end range.",
    [8, 7],
  ],
};
const defaults = [
  "press",
  "row",
  "raise",
  "curl",
  "triceps",
  "crunch",
  "squat",
  "ham",
  "glute",
  "calf",
  "wrist",
  "shrug",
  "hip",
  "back",
];
export function guide(x: Exercise) {
  const n = x.name.split("|")[0];
  let pattern = defaults[x.g];
  if (x.g === 0 && /Crucifixo|Crossover|Peck/.test(n)) pattern = "fly";
  if (x.g === 1 && !/Remada/.test(n))
    pattern = /Pullover|estendidos/.test(n) ? "pullover" : "pull";
  if (x.g === 2 && /Desenvolvimento|press/.test(n)) pattern = "overhead";
  if (x.g === 2 && /Face pull|Remada/.test(n)) pattern = "row";
  if ([0, 2, 4].includes(x.g) && /Flexão|Paralelas|Tríceps banco/.test(n))
    pattern = "push";
  if (x.g === 4 && /Supino/.test(n)) pattern = "press";
  if (x.g === 5 && /Rotação|lateral$|Giro|calcanhares/.test(n))
    pattern = "rotation";
  if (
    /Prancha|isométrico|Hollow|Dead bug|Bird dog|Escalador|Pallof|Roda/.test(n)
  )
    pattern = "brace";
  if (x.g === 6 && /xtensora/.test(n)) pattern = "knee";
  if (/Stiff|[Tt]erra|Bom dia|Swing|Pull through/.test(n)) pattern = "hinge";
  if (x.g === 8 && /Agachamento|Afundo/.test(n)) pattern = "squat";
  if (x.g === 10 && x.mode) pattern = "grip";
  if (x.g === 10 && /Rosca/.test(n)) pattern = "curl";
  const [tip, error, secondary] = patterns[pattern];
  return {
    tip,
    error,
    secondary: secondary.filter((g) => g !== x.g),
    level:
      /Nórdica|nórdica|arqueiro|renegada|Pistol|Pendlay|Push press|Swing/.test(
        n,
      )
        ? 2
        : [3, 5].includes(x.e)
          ? 0
          : 1,
  };
}
