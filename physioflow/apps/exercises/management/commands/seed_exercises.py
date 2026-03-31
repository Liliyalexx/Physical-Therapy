from django.core.management.base import BaseCommand
from django.utils.text import slugify
from apps.exercises.models import BodyRegion, ExerciseCategory, Exercise

SEED_DATA = [
    {
        "region": "Spine — Cervical", "icon": "body", "order": 1,
        "categories": [
            "Cervical Strain & Sprain",
            "Cervical Disc Herniation",
            "Cervical Radiculopathy",
            "Torticollis",
            "Postural Dysfunction — Forward Head",
        ]
    },
    {
        "region": "Spine — Thoracic", "icon": "body", "order": 2,
        "categories": [
            "Thoracic Kyphosis",
            "Thoracic Outlet Syndrome",
            "Rib Dysfunction",
            "Ankylosing Spondylitis (Thoracic)",
        ]
    },
    {
        "region": "Spine — Lumbar", "icon": "body", "order": 3,
        "categories": [
            "Lumbar Disc Herniation",
            "Lumbar Radiculopathy — Sciatica",
            "Lumbar Spinal Stenosis",
            "Lumbar Strain & Sprain",
            "Spondylolisthesis",
            "Sacroiliac Joint Dysfunction",
            "Degenerative Disc Disease (Lumbar)",
        ]
    },
    {
        "region": "Upper Limb — Shoulder", "icon": "fitness", "order": 4,
        "categories": [
            "Rotator Cuff Tear & Tendinopathy",
            "Shoulder Impingement Syndrome",
            "Adhesive Capsulitis — Frozen Shoulder",
            "Shoulder Instability & Dislocation Rehab",
            "Labral Tear (SLAP)",
            "Acromioclavicular Joint Injury",
            "Post-Surgical Shoulder Rehab",
        ]
    },
    {
        "region": "Upper Limb — Elbow", "icon": "fitness", "order": 5,
        "categories": [
            "Lateral Epicondylitis — Tennis Elbow",
            "Medial Epicondylitis — Golfer's Elbow",
            "Cubital Tunnel Syndrome",
            "Elbow Fracture Rehab",
            "Elbow Instability",
        ]
    },
    {
        "region": "Upper Limb — Wrist & Hand", "icon": "hand-left", "order": 6,
        "categories": [
            "Carpal Tunnel Syndrome",
            "De Quervain's Tenosynovitis",
            "Wrist Fracture Rehab",
            "Trigger Finger",
            "Dupuytren's Contracture Rehab",
            "Finger Tendon Repair Rehab",
            "Thumb UCL Injury — Skier's Thumb",
        ]
    },
    {
        "region": "Lower Limb — Hip", "icon": "body", "order": 7,
        "categories": [
            "Hip Osteoarthritis",
            "Hip Labral Tear",
            "Femoroacetabular Impingement (FAI)",
            "Hip Fracture Rehab",
            "Total Hip Replacement Rehab",
            "Piriformis Syndrome",
            "Greater Trochanteric Bursitis",
            "Hip Flexor Strain",
        ]
    },
    {
        "region": "Lower Limb — Knee", "icon": "body", "order": 8,
        "categories": [
            "ACL Reconstruction Rehab",
            "PCL & Collateral Ligament Rehab",
            "Meniscal Tear Rehab",
            "Patellofemoral Pain Syndrome",
            "Knee Osteoarthritis",
            "Total Knee Replacement Rehab",
            "Patellar Tendinopathy — Jumper's Knee",
            "IT Band Syndrome",
            "Knee Bursitis",
        ]
    },
    {
        "region": "Lower Limb — Ankle & Foot", "icon": "walk", "order": 9,
        "categories": [
            "Lateral Ankle Sprain Rehab",
            "Achilles Tendinopathy",
            "Achilles Tendon Rupture Rehab",
            "Plantar Fasciitis",
            "Ankle Fracture Rehab",
            "Peroneal Tendon Injury",
            "Hallux Valgus & Bunion Rehab",
            "Turf Toe",
            "Flat Foot — Pes Planus",
            "Medial Tibial Stress Syndrome — Shin Splints",
        ]
    },
    {
        "region": "Core & Pelvic", "icon": "body-outline", "order": 10,
        "categories": [
            "Functional Core Strengthening",
            "Core Endurance Training",
            "Abdominal Wall Rehab Post-Surgery",
            "Pelvic Floor Strengthening",
            "Pelvic Floor Relaxation",
            "Post-Partum Pelvic Rehab",
            "Diastasis Recti Rehab",
            "Glute Activation Program",
            "Hip-Spine Coordination",
        ]
    },
    {
        "region": "Neurological Rehab", "icon": "pulse", "order": 11,
        "categories": [
            "Upper Limb Function Post-Stroke",
            "Gait Rehabilitation Post-Stroke",
            "Balance & Coordination Post-Stroke",
            "Brachial Plexus Injury",
            "Radial/Ulnar/Median Nerve Palsy",
            "Vestibular Rehabilitation",
            "Fall Prevention Program",
            "Proprioception & Balance Training",
        ]
    },
    {
        "region": "Post-Surgical General", "icon": "medkit", "order": 12,
        "categories": [
            "Early Mobilization Protocol",
            "Scar Tissue Mobilization",
            "Post-Immobilization Stiffness Rehab",
        ]
    },
    {
        "region": "Sports Rehabilitation", "icon": "football", "order": 13,
        "categories": [
            "Sports-Specific Agility",
            "Plyometric Progression",
            "Power & Strength Return to Sport",
            "Running Mechanics Rehab",
        ]
    },
    {
        "region": "Paediatric & Geriatric", "icon": "people", "order": 14,
        "categories": [
            "Developmental Coordination",
            "Scoliosis Exercise Program (Youth)",
            "Sports Injury Rehab (Youth)",
            "Osteoporosis Exercise Program",
            "Frailty & Deconditioning",
            "Multi-Joint Mobility for Elderly",
        ]
    },
]

# Sample exercises per category (just a few starters for demo)
SAMPLE_EXERCISES = {
    "Lumbar Disc Herniation": [
        {
            "name": "Cat-Cow Stretch",
            "description": "Gentle spine mobilisation that reduces disc pressure and improves lumbar flexibility.",
            "instructions": "1. Start on hands and knees.\n2. Inhale and arch your back (cow — belly drops, head up).\n3. Exhale and round your back (cat — head drops, back arches up).\n4. Move slowly and breathe deeply.",
            "sets": 3, "reps": 10, "difficulty": "beginner",
        },
        {
            "name": "McKenzie Press-Up",
            "description": "Extension exercise to centralise disc herniation symptoms.",
            "instructions": "1. Lie face down, hands under shoulders.\n2. Press your upper body up while keeping your hips on the floor.\n3. Hold 1-2 seconds at top.\n4. Lower slowly.",
            "sets": 3, "reps": 10, "difficulty": "beginner",
        },
        {
            "name": "Bird-Dog",
            "description": "Core stabilisation exercise targeting the multifidus and erector spinae.",
            "instructions": "1. Start on hands and knees in a tabletop position.\n2. Extend right arm and left leg simultaneously.\n3. Hold 3 seconds. Return and repeat other side.\n4. Keep hips level throughout.",
            "sets": 3, "reps": 8, "difficulty": "intermediate",
        },
    ],
    "Rotator Cuff Tear & Tendinopathy": [
        {
            "name": "Pendulum Exercise",
            "description": "Gentle passive shoulder mobility to reduce pain and stiffness.",
            "instructions": "1. Lean forward supported by non-affected arm.\n2. Let affected arm hang freely.\n3. Gently swing arm in small circles (clockwise and anti-clockwise).\n4. Do not use shoulder muscles — use trunk momentum.",
            "sets": 3, "duration_seconds": 30, "difficulty": "beginner",
        },
        {
            "name": "Theraband External Rotation",
            "description": "Strengthens infraspinatus and teres minor.",
            "instructions": "1. Anchor band at elbow height.\n2. Hold band with elbow at 90° at side.\n3. Rotate forearm outward against resistance.\n4. Return slowly.",
            "sets": 3, "reps": 15, "difficulty": "intermediate",
            "equipment_needed": "Resistance band",
        },
    ],
    "ACL Reconstruction Rehab": [
        {
            "name": "Quad Sets",
            "description": "Early activation of the quadriceps muscle after ACL surgery.",
            "instructions": "1. Lie flat with leg straight.\n2. Tighten the quad muscle by pressing the back of your knee into the floor.\n3. Hold 5 seconds, relax.\n4. Do not bend the knee.",
            "sets": 3, "reps": 15, "duration_seconds": 5, "difficulty": "beginner",
        },
        {
            "name": "Straight Leg Raise",
            "description": "Builds quad and hip flexor strength without stressing the knee joint.",
            "instructions": "1. Lie flat. Bend uninvolved leg.\n2. Tighten quad of involved leg (quad set).\n3. Raise leg to height of opposite knee.\n4. Hold 2 seconds, lower slowly.",
            "sets": 3, "reps": 15, "difficulty": "beginner",
        },
        {
            "name": "Terminal Knee Extension (TKE)",
            "description": "Resisted knee extension in the last 30 degrees to strengthen VMO.",
            "instructions": "1. Anchor band behind knee.\n2. Stand with slight knee bend.\n3. Straighten knee against resistance.\n4. Hold 2 seconds, return.",
            "sets": 3, "reps": 15, "difficulty": "intermediate",
            "equipment_needed": "Resistance band",
        },
    ],
    "Plantar Fasciitis": [
        {
            "name": "Plantar Fascia Stretch",
            "description": "Morning stretch that reduces first-step pain.",
            "instructions": "1. Sit with foot crossed over opposite knee.\n2. Pull toes back toward shin until a stretch is felt in arch.\n3. Hold 30 seconds.\n4. Best performed before first step in morning.",
            "sets": 3, "duration_seconds": 30, "difficulty": "beginner",
        },
        {
            "name": "Calf Raise",
            "description": "Strengthens the soleus and Achilles tendon, reducing plantar load.",
            "instructions": "1. Stand on a step with heels hanging.\n2. Rise onto toes slowly (2 seconds up).\n3. Lower below step level (3 seconds down).\n4. Use one leg for progression.",
            "sets": 3, "reps": 15, "difficulty": "intermediate",
        },
    ],
    "Vestibular Rehabilitation": [
        {
            "name": "Gaze Stabilisation",
            "description": "Improves vestibulo-ocular reflex and reduces dizziness during head movement.",
            "instructions": "1. Hold a target (e.g. letter card) at arm's length at eye level.\n2. Move head side to side at medium speed while keeping target in focus.\n3. Start 30 seconds, build to 2 minutes.",
            "sets": 3, "duration_seconds": 60, "difficulty": "beginner",
        },
        {
            "name": "Single Leg Stance",
            "description": "Proprioception training for balance deficits.",
            "instructions": "1. Stand near a wall for safety.\n2. Lift one foot and balance on the other.\n3. Progress: eyes open → eyes closed → foam surface.\n4. Build up to 30 seconds each leg.",
            "sets": 3, "duration_seconds": 30, "difficulty": "intermediate",
        },
    ],
}


class Command(BaseCommand):
    help = 'Seed the exercise library with body regions, categories, and sample exercises'

    def handle(self, *args, **options):
        self.stdout.write('Seeding exercise library...')
        created_regions = 0
        created_categories = 0
        created_exercises = 0

        for entry in SEED_DATA:
            region, r_created = BodyRegion.objects.get_or_create(
                slug=slugify(entry["region"]),
                defaults={
                    "name": entry["region"],
                    "icon_name": entry["icon"],
                    "sort_order": entry["order"],
                }
            )
            if r_created:
                created_regions += 1

            for cat_name in entry["categories"]:
                cat_slug = slugify(cat_name)
                category, c_created = ExerciseCategory.objects.get_or_create(
                    slug=cat_slug,
                    defaults={"name": cat_name, "body_region": region}
                )
                if c_created:
                    created_categories += 1

                # Seed sample exercises for this category if available
                for ex_data in SAMPLE_EXERCISES.get(cat_name, []):
                    _, e_created = Exercise.objects.get_or_create(
                        name=ex_data["name"],
                        category=category,
                        defaults={
                            "description": ex_data.get("description", ""),
                            "instructions": ex_data.get("instructions", ""),
                            "sets": ex_data.get("sets"),
                            "reps": ex_data.get("reps"),
                            "duration_seconds": ex_data.get("duration_seconds"),
                            "difficulty": ex_data.get("difficulty", "beginner"),
                            "equipment_needed": ex_data.get("equipment_needed", ""),
                            "is_global": True,
                        }
                    )
                    if e_created:
                        created_exercises += 1

        self.stdout.write(self.style.SUCCESS(
            f'Done! Created {created_regions} regions, {created_categories} categories, '
            f'{created_exercises} exercises.'
        ))
