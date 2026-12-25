export const groups = [
  "Peitoral|Chest",
  "Costas|Back",
  "Ombros|Shoulders",
  "Bíceps|Biceps",
  "Tríceps|Triceps",
  "Abdômen|Core",
  "Quadríceps|Quads",
  "Posteriores|Hamstrings",
  "Glúteos|Glutes",
  "Panturrilhas|Calves",
  "Antebraços|Forearms",
  "Trapézio|Traps",
  "Adutores e abdutores|Adductors & abductors",
  "Lombar|Lower back",
];
export const gear = [
  "Peso corporal|Bodyweight",
  "Barra|Barbell",
  "Halteres|Dumbbells",
  "Máquina|Machine",
  "Cabo|Cable",
  "Elástico|Band",
  "Kettlebell",
  "Bola|Ball",
  "Outros|Other",
];
export type Exercise = {
  id: string;
  name: string;
  g: number;
  e: number;
  secondary?: number[];
  mode?: number;
  tip?: string;
  level?: number;
};
export const key = (g: number, i: number) => "rf-" + g + "-" + i;
const rows = `rf-0-0 0 1 Supino reto|Bench press
rf-0-1 0 2 Supino inclinado|Incline dumbbell press
rf-0-2 0 2 Crucifixo|Chest fly
rf-0-3 0 2 Supino reto com halteres|Dumbbell bench press
rf-0-4 0 1 Supino declinado|Decline press
rf-0-5 0 1 Supino inclinado com barra|Incline barbell press
rf-0-6 0 3 Supino máquina|Machine press
rf-0-7 0 3 Peck deck|Pec deck
rf-0-8 0 4 Crossover alto|High cable crossover
rf-0-9 0 4 Crossover baixo|Low cable crossover
rf-0-10 0 0 Flexão de braços|Push-up
rf-0-11 0 0 Flexão inclinada|Incline push-up
rf-0-12 0 0 Flexão declinada|Decline push-up
rf-0-13 0 0 Flexão arqueiro|Archer push-up
rf-0-14 0 0 Paralelas com inclinação|Chest dip
rf-0-15 0 5 Supino com elástico|Band chest press
rf-0-16 0 2 Crucifixo inclinado|Incline fly
rf-0-17 0 2 Supino no chão|Floor press
rf-0-18 0 4 Crucifixo unilateral|Single cable fly
rf-0-19 0 3 Supino no Smith|Smith bench press
rf-1-0 1 4 Remada baixa|Seated row
rf-1-1 1 4 Puxada alta|Lat pulldown
rf-1-2 1 2 Remada unilateral|Single-arm row
rf-1-3 1 1 Remada curvada|Bent-over row
rf-1-4 1 1 Remada Pendlay|Pendlay row
rf-1-5 1 1 Remada cavalinho|T-bar row
rf-1-6 1 3 Remada articulada|Lever row
rf-1-7 1 3 Remada com apoio|Chest-supported row
rf-1-8 1 4 Puxada neutra|Neutral pulldown
rf-1-9 1 4 Puxada supinada|Underhand pulldown
rf-1-10 1 4 Pulldown com braços estendidos|Straight-arm pulldown
rf-1-11 1 0 Barra fixa|Pull-up
rf-1-12 1 0 Barra supinada|Chin-up
rf-1-13 1 0 Remada invertida|Inverted row
rf-1-14 1 3 Barra assistida|Assisted pull-up
rf-1-15 1 2 Pullover|Dumbbell pullover
rf-1-16 1 2 Remada serrote no banco inclinado|Incline bench row
rf-1-17 1 5 Remada com elástico|Banded row
rf-1-18 1 4 Remada alta sentada|Seated high row
rf-1-19 1 4 Puxada unilateral|One-arm pulldown
rf-1-20 1 6 Remada com kettlebell|Kettlebell row
rf-1-21 1 0 Barra neutra|Neutral pull-up
rf-1-22 1 5 Puxada com elástico|Band pulldown
rf-1-23 1 3 Pullover máquina|Machine pullover
rf-1-24 1 2 Remada renegada|Renegade row
rf-2-0 2 2 Elevação lateral|Lateral raise
rf-2-1 2 2 Desenvolvimento|Shoulder press
rf-2-2 2 2 Crucifixo inverso|Reverse fly
rf-2-3 2 2 Elevação frontal|Front raise
rf-2-4 2 1 Desenvolvimento militar|Military press
rf-2-5 2 2 Desenvolvimento Arnold|Arnold press
rf-2-6 2 4 Elevação lateral na polia|Cable lateral raise
rf-2-7 2 4 Face pull|Face pull
rf-2-8 2 3 Desenvolvimento máquina|Machine shoulder press
rf-2-9 2 3 Voador inverso|Reverse pec deck
rf-2-10 2 1 Remada alta|Upright row
rf-2-11 2 5 Elevação lateral com elástico|Band lateral raise
rf-2-12 2 4 Elevação frontal na polia|Cable front raise
rf-2-13 2 2 Elevação em Y|Y raise
rf-2-14 2 0 Flexão pike|Pike push-up
rf-2-15 2 1 Landmine press|Landmine press
rf-2-16 2 6 Desenvolvimento unilateral|One-arm kettlebell press
rf-2-17 2 4 Crucifixo inverso na polia|Cable reverse fly
rf-2-18 2 3 Elevação lateral máquina|Machine lateral raise
rf-2-19 2 1 Push press|Push press
rf-3-0 3 1 Rosca direta|Barbell curl
rf-3-1 3 2 Rosca alternada|Alternating curl
rf-3-2 3 2 Rosca martelo|Hammer curl
rf-3-3 3 2 Rosca concentrada|Concentration curl
rf-3-4 3 1 Rosca Scott|Preacher curl
rf-3-5 3 2 Rosca inclinada|Incline curl
rf-3-6 3 2 Rosca aranha|Spider curl
rf-3-7 3 4 Rosca na polia baixa|Cable curl
rf-3-8 3 4 Rosca com corda|Rope curl
rf-3-9 3 1 Rosca barra W|EZ-bar curl
rf-3-10 3 3 Rosca na máquina|Machine curl
rf-3-11 3 2 Rosca Zottman|Zottman curl
rf-3-12 3 5 Rosca com elástico|Band curl
rf-3-13 3 4 Rosca dupla na polia alta|High cable curl
rf-3-14 3 2 Rosca cruzada|Cross-body curl
rf-4-0 4 4 Tríceps na corda|Rope pushdown
rf-4-1 4 1 Tríceps testa|Skull crusher
rf-4-2 4 2 Tríceps francês|Overhead extension
rf-4-3 4 2 Tríceps coice|Kickback
rf-4-4 4 4 Tríceps barra reta|Straight bar pushdown
rf-4-5 4 4 Tríceps unilateral|Single-arm pushdown
rf-4-6 4 4 Extensão acima da cabeça|Overhead cable extension
rf-4-7 4 1 Supino fechado|Close grip bench
rf-4-8 4 0 Flexão diamante|Diamond push-up
rf-4-9 4 0 Tríceps banco|Bench dip
rf-4-10 4 0 Paralelas verticais|Triceps dip
rf-4-11 4 3 Tríceps máquina|Machine extension
rf-4-12 4 5 Extensão com elástico|Band extension
rf-4-13 4 2 Tríceps testa com halteres|Dumbbell skull crusher
rf-4-14 4 4 Coice no cabo|Cable kickback
rf-5-0 5 0 Abdominal curto|Crunch
rf-5-1 5 0 Elevação de pernas|Leg raise
rf-5-2 5 4 Abdominal na polia|Cable crunch
rf-5-3 5 0 Prancha|Plank
rf-5-4 5 0 Prancha lateral|Side plank
rf-5-5 5 0 Abdominal bicicleta|Bicycle crunch
rf-5-6 5 0 Abdominal reverso|Reverse crunch
rf-5-7 5 0 Abdominal canivete|V-up
rf-5-8 5 0 Escalador|Mountain climber
rf-5-9 5 0 Dead bug|Dead bug
rf-5-10 5 0 Elevação de joelhos suspenso|Hanging knee raise
rf-5-11 5 8 Roda abdominal|Ab wheel rollout
rf-5-12 5 4 Rotação na polia|Wood chop
rf-5-13 5 4 Pallof press|Pallof press
rf-5-14 5 7 Abdominal na bola|Ball crunch
rf-5-15 5 0 Hollow hold|Hollow hold
rf-5-16 5 2 Flexão lateral|Side bend
rf-5-17 5 0 Toque nos calcanhares|Heel taps
rf-5-18 5 3 Abdominal máquina|Machine crunch
rf-5-19 5 7 Giro russo|Russian twist
rf-6-0 6 1 Agachamento|Squat
rf-6-1 6 3 Leg press|Leg press
rf-6-2 6 3 Cadeira extensora|Leg extension
rf-6-3 6 0 Agachamento livre|Air squat
rf-6-4 6 1 Agachamento frontal|Front squat
rf-6-5 6 6 Agachamento goblet|Goblet squat
rf-6-6 6 3 Agachamento hack|Hack squat
rf-6-7 6 3 Agachamento Smith|Smith squat
rf-6-8 6 2 Agachamento búlgaro|Split squat
rf-6-9 6 2 Avanço|Forward lunge
rf-6-10 6 2 Passada|Walking lunge
rf-6-11 6 0 Agachamento isométrico na parede|Wall sit
rf-6-12 6 3 Leg press unilateral|Single leg press
rf-6-13 6 3 Extensora unilateral|Single leg extension
rf-6-14 6 2 Subida no banco|Step-up
rf-7-0 7 3 Mesa flexora|Lying leg curl
rf-7-1 7 1 Stiff|Stiff-leg deadlift
rf-7-2 7 3 Cadeira flexora|Seated leg curl
rf-7-3 7 1 Terra romeno|Romanian deadlift
rf-7-4 7 2 Stiff com halteres|Dumbbell stiff-leg deadlift
rf-7-5 7 2 Terra romeno unilateral|Single-leg RDL
rf-7-6 7 0 Flexão nórdica|Nordic curl
rf-7-7 7 7 Flexão de joelhos na bola|Ball leg curl
rf-7-8 7 3 Flexora em pé|Standing leg curl
rf-7-9 7 5 Flexão de joelhos com elástico|Band leg curl
rf-7-10 7 4 Flexão de joelho na polia|Cable leg curl
rf-7-11 7 0 Ponte com caminhada|Bridge walkout
rf-7-12 7 0 Flexão deslizante|Sliding leg curl
rf-7-13 7 3 Flexora unilateral sentada|Single seated curl
rf-7-14 7 6 Terra romeno com kettlebell|Kettlebell RDL
rf-8-0 8 1 Elevação pélvica|Hip thrust
rf-8-1 8 0 Ponte de glúteos|Glute bridge
rf-8-2 8 4 Coice na polia|Cable kickback
rf-8-3 8 0 Ponte unilateral|Single-leg bridge
rf-8-4 8 3 Elevação pélvica máquina|Machine hip thrust
rf-8-5 8 0 Coice em quatro apoios|Donkey kick
rf-8-6 8 6 Swing|Kettlebell swing
rf-8-7 8 1 Terra sumô|Sumo deadlift
rf-8-8 8 4 Pull through|Pull through
rf-8-9 8 2 Afundo reverso|Reverse lunge
rf-8-10 8 1 Agachamento sumô|Sumo squat
rf-8-11 8 5 Ponte com elástico|Band bridge
rf-8-12 8 3 Coice na máquina|Machine kickback
rf-8-13 8 2 Elevação pélvica unilateral|Single leg hip thrust
rf-8-14 8 0 Ponte borboleta|Frog pump
rf-9-0 9 3 Panturrilha em pé|Standing calf raise
rf-9-1 9 3 Panturrilha sentada|Seated calf raise
rf-9-2 9 3 Panturrilha no leg press|Calf press
rf-9-3 9 0 Panturrilha no degrau|Step calf raise
rf-9-4 9 2 Panturrilha unilateral|Single calf raise
rf-9-5 9 1 Panturrilha com barra|Barbell calf raise
rf-9-6 9 3 Panturrilha no Smith|Smith calf raise
rf-9-7 9 2 Panturrilha sentada com halteres|Seated dumbbell calf raise
rf-10-0 10 1 Rosca inversa|Reverse curl
rf-10-1 10 1 Flexão de punhos|Wrist curl
rf-10-2 10 2 Extensão de punhos|Reverse wrist curl
rf-10-3 10 2 Pronação de punho|Wrist pronation
rf-10-4 10 2 Supinação de punho|Wrist supination
rf-10-5 10 0 Suspensão na barra|Dead hang
rf-10-6 10 2 Caminhada do fazendeiro|Farmer walk
rf-10-7 10 8 Pinça de anilhas|Plate pinch
rf-11-0 11 1 Encolhimento com barra|Barbell shrug
rf-11-1 11 2 Encolhimento com halteres|Dumbbell shrug
rf-11-2 11 4 Encolhimento no cabo|Cable shrug
rf-11-3 11 3 Encolhimento máquina|Machine shrug
rf-11-4 11 0 Retração escapular na barra|Scapular pull-up
rf-11-5 11 2 Encolhimento inclinado|Incline shrug
rf-11-6 11 5 Encolhimento com elástico|Band shrug
rf-11-7 11 6 Encolhimento unilateral|Single kettlebell shrug
rf-12-0 12 3 Cadeira adutora|Hip adduction
rf-12-1 12 3 Cadeira abdutora|Hip abduction
rf-12-2 12 4 Adução na polia|Cable adduction
rf-12-3 12 4 Abdução na polia|Cable abduction
rf-12-4 12 5 Caminhada lateral|Band side steps
rf-12-5 12 0 Avanço lateral|Lateral lunge
rf-12-6 12 5 Concha|Clamshell
rf-12-7 12 0 Abdução lateral deitada|Side lying abduction
rf-13-0 13 0 Extensão lombar|Back extension
rf-13-1 13 0 Superman|Superman
rf-13-2 13 0 Bird dog|Bird dog
rf-13-3 13 1 Bom dia|Good morning
rf-13-4 13 1 Levantamento terra|Deadlift
rf-13-5 13 3 Extensão lombar máquina|Machine back extension
rf-13-6 13 3 Hiperextensão reversa|Reverse hyperextension
rf-13-7 13 0 Extensão alternada no solo|Alternating prone lift`;
export const library: Exercise[] = rows.split("\n").map((line) => {
  const [id, g, e, ...rest] = line.split(" "),
    name = rest.join(" ");
  return {
    id,
    g: +g,
    e: +e,
    name,
    mode: /Prancha|isométrico|hold|Suspensão|Pinça/.test(name)
      ? 1
      : /fazendeiro/.test(name)
        ? 2
        : 0,
  };
});
