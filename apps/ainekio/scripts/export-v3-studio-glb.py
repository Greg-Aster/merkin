#!/usr/bin/env python3
"""
Export the articulated, cutaway-ready Ainekio V3 "Killdozer" studio GLB
into apps/ainekio/public/models/ainekio-v3.glb from Slave/hardware/v2-12servo/v3-2.blend.

Preserves:
  1. Exact V3_RobotRoot + V3_{RL,RR,FL,FR}_{Shoulder,Carrier,Crank,Knee,Rod,Ankle,AnkleS1,AnkleIdler,AnkleK2}
     pivot hierarchy matching apps/simulator/src/viewport/virtualRobotRig.ts, with V3_RobotRoot
     elevated to y = +0.180934 m so leveled crawler soles rest flush on the y = 0 studio floor.
  2. Dedicated V3_FaceDisplay quad bound dynamically by src/lib/robot-faces.ts.
  3. Clean Ext_V3_* vs Int_V3_* modular mesh buckets so Full Shell, X-Ray Cutaway, Bare Core,
     and Explode Assembly all work in RobotModelViewer.svelte while keeping internal Q6A compute,
     4x 21700 battery pack, ESP32-P4, PCA9685, and DS3225 PRO servos visible inside the hull.
"""

from __future__ import annotations

import json
import subprocess
import sys
import tempfile
from pathlib import Path

AINEKIO_ROOT = Path("/home/greggles/Ainekio")
MERKIN_ROOT = Path("/home/greggles/Merkin")
BLENDER_BIN = Path("/home/greggles/blender-5.2.2-linux-x64/blender")
BLEND_FILE = AINEKIO_ROOT / "Slave/hardware/v2-12servo/v3-2.blend"
V3_GEOMETRY_JSON = AINEKIO_ROOT / "Slave/software/models/v3-12servo/geometry.json"
GLTF_TRANSFORM = MERKIN_ROOT / "node_modules/.bin/gltf-transform"
OUT_GLB = MERKIN_ROOT / "apps/ainekio/public/models/ainekio-v3.glb"

BLENDER_SCRIPT = r"""
import json, math, sys
from pathlib import Path
import bpy, bmesh, mathutils

raw_glb_path = Path(sys.argv[sys.argv.index("--") + 1])
geo_json_path = Path(sys.argv[sys.argv.index("--") + 2])
report_path = Path(sys.argv[sys.argv.index("--") + 3])

geo = json.loads(geo_json_path.read_text(encoding="utf-8"))
SH_Z_ROBOT_MM = 140.0
STANDING_ROOT_HEIGHT_M = 0.180934
V3_LEGS_ORDER = ("rear_left", "rear_right", "front_left", "front_right")

sc = bpy.data.scenes["v3"]
if bpy.context.window is not None:
    bpy.context.window.scene = sc
vl = sc.view_layers[0]
orig = sc.objects["V3 | Robot Origin"]

# Force all 4 legs to exact CAD neutral (0, 0, 0) with active double-parallelogram constraints
for leg_key in ("RL", "RR", "FL", "FR"):
    for obj_name in (f"V3 | {leg_key} | Shoulder Origin", f"V3 | {leg_key} | Linkage Calculation"):
        obj = bpy.data.objects.get(obj_name)
        if obj is not None:
            for prop in ("h_deg", "alpha_deg", "theta_deg"):
                if prop in obj:
                    obj[prop] = 0.0
            obj.update_tag()
    for cname in (
        f"V3 | {leg_key} | Ankle Axis (F)",
        f"V3 | {leg_key} | AnkleLink - S1 Pivot",
        f"V3 | {leg_key} | AnkleLink - Knee Idler Axis (D)",
        f"V3 | {leg_key} | AnkleLink - K2 Pivot",
    ):
        co = bpy.data.objects.get(cname)
        if co is not None:
            for c in co.constraints:
                c.mute = False
            co.update_tag()

sc.frame_set(sc.frame_current)
vl.update()
deps = bpy.context.evaluated_depsgraph_get()
orig_eval = orig.evaluated_get(deps)
inv_orig = orig_eval.matrix_world.inverted()

pivots = {}
ankle_level_rad = {}
for leg_key in ("RL", "RR", "FL", "FR"):
    leg_pivots = {}
    for pkey, pname in (
        ("ankle", f"V3 | {leg_key} | Ankle Axis (F)"),
        ("ankleS1", f"V3 | {leg_key} | AnkleLink - S1 Pivot"),
        ("ankleIdler", f"V3 | {leg_key} | AnkleLink - Knee Idler Axis (D)"),
        ("ankleK2", f"V3 | {leg_key} | AnkleLink - K2 Pivot"),
    ):
        po = bpy.data.objects.get(pname)
        if po is not None:
            m_rob = inv_orig @ po.evaluated_get(deps).matrix_world
            leg_pivots[pkey] = [float(v) for v in m_rob.translation]
    pivots[leg_key] = leg_pivots

    foot_obj = bpy.data.objects.get(f"V3 | {leg_key} | Komatsu - Sloped Split-Toe Crawler Foot")
    if foot_obj is not None and "ankle" in leg_pivots:
        fe = foot_obj.evaluated_get(deps)
        fm = fe.to_mesh()
        m_rob = inv_orig @ fe.matrix_world
        best_a = 0.0
        best_n = None
        for poly in fm.polygons:
            n = (m_rob.to_3x3() @ poly.normal).normalized()
            if n.z < -0.7 and poly.area > best_a:
                best_a = poly.area
                best_n = n
        fe.to_mesh_clear()
        if best_n is not None:
            pitch = math.atan2(float(best_n.x), float(-best_n.z))
            if abs(pitch) > math.radians(0.5):
                ankle_level_rad[f"V3_{leg_key}_Ankle"] = (pitch, leg_pivots["ankle"])

# Track collection membership path for each visible object
obj_col_paths = {}
def collect_col_objs(lc, path=(), under_v3=False):
    if lc.exclude or lc.hide_viewport or lc.collection.hide_viewport:
        return set()
    now_v3 = under_v3 or (lc.name == "V3 | DSSERVO Robot")
    next_path = path + (lc.name,)
    res = set()
    if now_v3:
        for o in lc.collection.objects:
            if not o.hide_viewport and not o.hide_render:
                res.add(o)
                obj_col_paths.setdefault(o.name, []).append(next_path)
    for ch in lc.children:
        res |= collect_col_objs(ch, next_path, now_v3)
    return res

vis_objs = collect_col_objs(vl.layer_collection)

# Skip tiny fasteners/bearings/backup helpers while KEEPING internal Q6A, batteries, ESP32-P4, PCA9685, and servos!
SKIP_TOKENS = (
    "screw", "hex nut", "locknut", "m2.6", "m3x", "m3 ", "m2.5", "25t spline", "shim",
    "bearing 683zz", "bearing f688zz", "presep_", "preartpass_", "preclip_", "prelapjoint_",
    "premid", "preouter", "prepod", "prerear", "preisogrid", "wire grommet",
    "6-pin header", "header pins", "flex route", "msp2807_rear",
)

def should_skip(name: str) -> bool:
    low = name.lower()
    return any(tok in low for tok in SKIP_TOKENS)

def classify_pivot_and_bucket(obj):
    name = obj.name
    low = name.lower()
    col_names = [c for p in obj_col_paths.get(name, []) for c in p]
    in_shell_col = any("Komatsu Industrial Shell" in c for c in col_names)

    chain = []
    cur = obj
    while cur is not None and cur != orig:
        chain.append(cur.name)
        cur = cur.parent

    for leg in ("RL", "RR", "FL", "FR"):
        if name == f"V3 | {leg} | Komatsu - Sloped Split-Toe Crawler Foot" or any(f"V3 | {leg} | Ankle Axis (F)" == n for n in chain):
            return f"V3_{leg}_Ankle", f"Int_V3_{leg}_Ankle"
        if any(f"V3 | {leg} | AnkleLink - K2 Pivot" == n for n in chain):
            return f"V3_{leg}_AnkleK2", f"Int_V3_{leg}_AnkleK2"
        if any(f"V3 | {leg} | AnkleLink - Knee Idler Axis (D)" == n for n in chain):
            return f"V3_{leg}_AnkleIdler", f"Int_V3_{leg}_AnkleIdler"
        if any(f"V3 | {leg} | AnkleLink - S1 Pivot" == n for n in chain):
            return f"V3_{leg}_AnkleS1", f"Int_V3_{leg}_AnkleS1"
        if any(f"V3 | {leg} | Knee Axis (D)" == n for n in chain):
            is_shin_armor = "shin - 02 contoured shin armor shell" in low or "shin shell" in low
            prefix = "Ext" if is_shin_armor else "Int"
            suffix = "ShinArmor" if is_shin_armor else "Knee"
            return f"V3_{leg}_Knee", f"{prefix}_V3_{leg}_{suffix}"
        if any(f"V3 | {leg} | Rod Input Axis (P)" == n for n in chain):
            return f"V3_{leg}_Rod", f"Int_V3_{leg}_Rod"
        if any(f"V3 | {leg} | Carrier Axis (O)" == n for n in chain):
            is_thigh_armor = "thigh shell" in low
            prefix = "Ext" if is_thigh_armor else "Int"
            suffix = "ThighArmor" if is_thigh_armor else "Carrier"
            return f"V3_{leg}_Carrier", f"{prefix}_V3_{leg}_{suffix}"
        if any(f"V3 | {leg} | Crank Axis (C)" == n for n in chain):
            return f"V3_{leg}_Crank", f"Int_V3_{leg}_Crank"
        if any(f"V3 | {leg} | Shoulder Origin" == n for n in chain):
            is_hip_ext = in_shell_col or "hip drum" in low
            prefix = "Ext" if is_hip_ext else "Int"
            suffix = "HipDrum" if is_hip_ext else "Shoulder"
            return f"V3_{leg}_Shoulder", f"{prefix}_V3_{leg}_{suffix}"

    # Body-root classification into modular Ext_ / Int_ buckets for X-Ray, Core, and Explode
    if any("Power & Battery" in c for c in col_names):
        return "V3_RobotRoot", "Int_V3_Power"
    if any("Electronics & Control" in c for c in col_names):
        return "V3_RobotRoot", "Int_V3_Electronics"
    if any("Dorsal Radiator Core" in c for c in col_names):
        return "V3_RobotRoot", "Ext_V3_DorsalCore"
    if any("Rear Ribbed Cargo Trunk" in c for c in col_names):
        return "V3_RobotRoot", "Ext_V3_CargoTrunk"
    if any("Swept ROPS Bull-Bar" in c for c in col_names):
        return "V3_RobotRoot", "Ext_V3_ROPS"
    if any("Strobe Beacon" in c for c in col_names):
        return "V3_RobotRoot", "Ext_V3_Beacon"
    if any("Cast Display Bezel" in c for c in col_names):
        return "V3_RobotRoot", "Ext_V3_DisplayBezel"
    if any("Lower Belly Hull" in c for c in col_names):
        if "fender liner" in low:
            return "V3_RobotRoot", "Int_V3_FenderLiners"
        return "V3_RobotRoot", "Ext_V3_BellyHull"
    if any("Left Sculpted Side Sponson" in c for c in col_names):
        return "V3_RobotRoot", "Ext_V3_LeftSponson"
    if any("Right Sculpted Side Sponson" in c for c in col_names):
        return "V3_RobotRoot", "Ext_V3_RightSponson"
    if in_shell_col:
        return "V3_RobotRoot", "Ext_V3_FrontArmor"
    return "V3_RobotRoot", "Int_V3_ChassisCore"

M_CAD_TO_BL = mathutils.Matrix((
    ( 0.0,    0.001, 0.0,   0.0),
    (-0.001,  0.0,   0.0,   0.0),
    ( 0.0,    0.0,   0.001, 0.0),
    ( 0.0,    0.0,   0.0,   1.0),
))

def cad_pt_to_bl_m(pt_mm) -> mathutils.Vector:
    return mathutils.Vector((float(pt_mm[1]) * 1e-3, -float(pt_mm[0]) * 1e-3, float(pt_mm[2]) * 1e-3))

exp_sc = bpy.data.scenes.new("V3_Studio_GLTF_Export")
exp_col = exp_sc.collection

def make_empty(name: str, loc_bl, parent=None):
    e = bpy.data.objects.new(name, None)
    e.empty_display_type = "PLAIN_AXES"
    e.empty_display_size = 0.01
    e.location = loc_bl
    if parent is not None:
        e.parent = parent
    exp_col.objects.link(e)
    return e

# Place V3_RobotRoot at z = +STANDING_ROOT_HEIGHT_M in Blender (-> y = +0.180934 m in glTF)
# so neutral crawler soles sit flush on y = 0 in RobotModelViewer.svelte!
robot_root = make_empty("V3_RobotRoot", mathutils.Vector((0.0, 0.0, STANDING_ROOT_HEIGHT_M)), None)
node_objs = {"V3_RobotRoot": robot_root}
node_origin_body_mm = {"V3_RobotRoot": mathutils.Vector((0.0, 0.0, 0.0))}

lk = geo["linkage_mm"]
L_crk = float(lk["crank"])
t0 = float(lk["theta_zero_rad"])

for phys_name in V3_LEGS_ORDER:
    lg = geo["legs"][phys_name]
    cad_leg = lg["cad_leg"]
    leg_pivots = pivots.get(cad_leg, {})
    sh_rob = lg["shoulder_in_robot_mm"]
    sh_body = mathutils.Vector((float(sh_rob[0]), float(sh_rob[1]), float(sh_rob[2]) - SH_Z_ROBOT_MM))
    car_sh = mathutils.Vector([float(x) for x in lg["carrier_in_shoulder_mm"]])
    crk_sh = mathutils.Vector([float(x) for x in lg["crank_in_shoulder_mm"]])
    knee_sh = mathutils.Vector([float(x) for x in lg["knee_neutral_in_shoulder_mm"]])
    rod_sh = mathutils.Vector((crk_sh.x + L_crk * math.cos(t0), crk_sh.y, crk_sh.z + L_crk * math.sin(t0)))

    if "ankle" in leg_pivots:
        ank_body = mathutils.Vector((float(leg_pivots["ankle"][0]), float(leg_pivots["ankle"][1]), float(leg_pivots["ankle"][2]) - SH_Z_ROBOT_MM))
        ank_in_knee_body = ank_body - (sh_body + knee_sh)
    else:
        ank_k = lg["ankle_pivot_in_knee_mm"]
        ky = math.radians(float(lg["knee_neutral_rot_y_deg"]))
        cy, sy = math.cos(ky), math.sin(ky)
        ank_in_knee_body = mathutils.Vector((cy * float(ank_k[0]) + sy * float(ank_k[2]), float(ank_k[1]), -sy * float(ank_k[0]) + cy * float(ank_k[2])))
        ank_body = sh_body + knee_sh + ank_in_knee_body

    sh_node = f"V3_{cad_leg}_Shoulder"
    car_node = f"V3_{cad_leg}_Carrier"
    crk_node = f"V3_{cad_leg}_Crank"
    knee_node = f"V3_{cad_leg}_Knee"
    rod_node = f"V3_{cad_leg}_Rod"
    ank_node = f"V3_{cad_leg}_Ankle"

    sh_empty = make_empty(sh_node, cad_pt_to_bl_m(sh_body), robot_root)
    car_empty = make_empty(car_node, cad_pt_to_bl_m(car_sh), sh_empty)
    crk_empty = make_empty(crk_node, cad_pt_to_bl_m(crk_sh), sh_empty)
    knee_empty = make_empty(knee_node, cad_pt_to_bl_m(knee_sh), sh_empty)
    rod_empty = make_empty(rod_node, cad_pt_to_bl_m(rod_sh), sh_empty)
    ank_empty = make_empty(ank_node, cad_pt_to_bl_m(ank_in_knee_body), knee_empty)

    node_objs[sh_node] = sh_empty
    node_objs[car_node] = car_empty
    node_objs[crk_node] = crk_empty
    node_objs[knee_node] = knee_empty
    node_objs[rod_node] = rod_empty
    node_objs[ank_node] = ank_empty

    node_origin_body_mm[sh_node] = sh_body
    node_origin_body_mm[car_node] = sh_body + car_sh
    node_origin_body_mm[crk_node] = sh_body + crk_sh
    node_origin_body_mm[knee_node] = sh_body + knee_sh
    node_origin_body_mm[rod_node] = sh_body + rod_sh
    node_origin_body_mm[ank_node] = ank_body

    if "ankleS1" in leg_pivots:
        s1_body = mathutils.Vector((float(leg_pivots["ankleS1"][0]), float(leg_pivots["ankleS1"][1]), float(leg_pivots["ankleS1"][2]) - SH_Z_ROBOT_MM))
        s1_node = f"V3_{cad_leg}_AnkleS1"
        node_objs[s1_node] = make_empty(s1_node, cad_pt_to_bl_m(s1_body - sh_body), sh_empty)
        node_origin_body_mm[s1_node] = s1_body
    if "ankleIdler" in leg_pivots:
        id_body = mathutils.Vector((float(leg_pivots["ankleIdler"][0]), float(leg_pivots["ankleIdler"][1]), float(leg_pivots["ankleIdler"][2]) - SH_Z_ROBOT_MM))
        id_node = f"V3_{cad_leg}_AnkleIdler"
        id_empty = make_empty(id_node, cad_pt_to_bl_m(id_body - (sh_body + knee_sh)), knee_empty)
        node_objs[id_node] = id_empty
        node_origin_body_mm[id_node] = id_body
        if "ankleK2" in leg_pivots:
            k2_body = mathutils.Vector((float(leg_pivots["ankleK2"][0]), float(leg_pivots["ankleK2"][1]), float(leg_pivots["ankleK2"][2]) - SH_Z_ROBOT_MM))
            k2_node = f"V3_{cad_leg}_AnkleK2"
            node_objs[k2_node] = make_empty(k2_node, cad_pt_to_bl_m(k2_body - id_body), id_empty)
            node_origin_body_mm[k2_node] = k2_body

mat_cache = {}
mat_counter = 0

def material_has_image_tex(mat) -> bool:
    if mat is None or not mat.use_nodes or not mat.node_tree:
        return False
    pnode = next((n for n in mat.node_tree.nodes if n.type == "BSDF_PRINCIPLED"), None)
    if pnode is None or not pnode.inputs["Base Color"].is_linked:
        return False
    return any(n.type == "TEX_IMAGE" and getattr(n, "image", None) is not None for n in mat.node_tree.nodes)

def get_export_material(m) -> bpy.types.Material:
    global mat_counter
    key = f"mat::{m.name}" if m is not None else "__none__"
    if key in mat_cache:
        return mat_cache[key]

    if material_has_image_tex(m):
        out_m = bpy.data.materials.new(name=f"v3_tex_{mat_counter:03d}")
        mat_counter += 1
        out_m.use_nodes = True
        nt = out_m.node_tree
        nt.nodes.clear()
        out_n = nt.nodes.new("ShaderNodeOutputMaterial")
        bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
        nt.links.new(bsdf.outputs["BSDF"], out_n.inputs["Surface"])
        src_pnode = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
        bsdf.inputs["Metallic"].default_value = float(src_pnode.inputs["Metallic"].default_value)
        bsdf.inputs["Roughness"].default_value = float(src_pnode.inputs["Roughness"].default_value)
        src_tex = next(n for n in m.node_tree.nodes if n.type == "TEX_IMAGE" and n.image is not None)
        tex_n = nt.nodes.new("ShaderNodeTexImage")
        tex_n.image = src_tex.image
        nt.links.new(tex_n.outputs["Color"], bsdf.inputs["Base Color"])
        mat_cache[key] = out_m
        return out_m

    col = [0.085, 0.095, 0.108, 1.0]
    metal = 0.35
    rough = 0.48
    emissive = None
    if m is not None:
        col = [float(c) for c in m.diffuse_color[:4]]
        metal = float(m.metallic)
        rough = float(m.roughness)
        if m.use_nodes and m.node_tree:
            for n in m.node_tree.nodes:
                if n.type == "BSDF_PRINCIPLED":
                    bc = n.inputs["Base Color"].default_value
                    col = [float(bc[0]), float(bc[1]), float(bc[2]), 1.0]
                    metal = float(n.inputs["Metallic"].default_value)
                    rough = float(n.inputs["Roughness"].default_value)
                    if "Emission Color" in n.inputs and "Emission Strength" in n.inputs:
                        es = float(n.inputs["Emission Strength"].default_value)
                        if es > 0.01:
                            ec = n.inputs["Emission Color"].default_value
                            scale = min(1.0, es)
                            emissive = [
                                min(1.0, float(ec[0]) * scale),
                                min(1.0, float(ec[1]) * scale),
                                min(1.0, float(ec[2]) * scale),
                            ]
                    break
        low_m = m.name.lower()
        if "ws2812" in low_m and "emitter" in low_m:
            emissive = [0.96, 0.88, 0.58]
        elif "amber beacon" in low_m:
            emissive = [1.0, 0.38, 0.02]
        elif "cast gunmetal" in low_m:
            col = [0.13, 0.145, 0.165, 1.0]
            metal, rough = 0.58, 0.42
        elif "dark iron" in low_m:
            col = [0.055, 0.060, 0.068, 1.0]
            metal, rough = 0.40, 0.52
        elif "hazard black" in low_m or "black housing" in low_m:
            col = [0.022, 0.024, 0.028, 1.0]
            metal, rough = 0.05, 0.58

    out_m = bpy.data.materials.new(name=f"v3_mat_{mat_counter:03d}")
    mat_counter += 1
    out_m.use_nodes = True
    nt = out_m.node_tree
    nt.nodes.clear()
    out_n = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    nt.links.new(bsdf.outputs["BSDF"], out_n.inputs["Surface"])
    bsdf.inputs["Base Color"].default_value = (col[0], col[1], col[2], 1.0)
    bsdf.inputs["Metallic"].default_value = metal
    bsdf.inputs["Roughness"].default_value = rough
    if emissive is not None:
        bsdf.inputs["Emission Color"].default_value = (emissive[0], emissive[1], emissive[2], 1.0)
        bsdf.inputs["Emission Strength"].default_value = 1.0
    out_m.diffuse_color = (col[0], col[1], col[2], 1.0)
    out_m.metallic = metal
    out_m.roughness = rough
    mat_cache[key] = out_m
    return out_m

buckets = {}
total_polys = 0
kept_parts = 0

for obj in sorted(vis_objs, key=lambda o: o.name):
    if obj.type != "MESH" or should_skip(obj.name):
        continue
    eval_obj = obj.evaluated_get(deps)
    tmp_mesh = bpy.data.meshes.new_from_object(eval_obj, preserve_all_data_layers=True, depsgraph=deps)
    if tmp_mesh is None or len(tmp_mesh.polygons) == 0:
        if tmp_mesh is not None:
            bpy.data.meshes.remove(tmp_mesh)
        continue

    pivot_node, bucket_name = classify_pivot_and_bucket(obj)
    if pivot_node not in node_objs:
        pivot_node = "V3_RobotRoot"
    origin_body = node_origin_body_mm[pivot_node]

    m_rob = inv_orig @ eval_obj.matrix_world
    if pivot_node in ankle_level_rad:
        pitch, piv = ankle_level_rad[pivot_node]
        piv_v = mathutils.Vector((float(piv[0]), float(piv[1]), float(piv[2])))
        m_lvl = mathutils.Matrix.Translation(piv_v) @ mathutils.Matrix.Rotation(pitch, 4, "Y") @ mathutils.Matrix.Translation(-piv_v)
        m_rob = m_lvl @ m_rob
    t_to_node = mathutils.Matrix.Translation(mathutils.Vector((0.0, 0.0, -SH_Z_ROBOT_MM)) - origin_body)
    m_full = M_CAD_TO_BL @ t_to_node @ m_rob
    tmp_mesh.transform(m_full)
    if m_full.determinant() < 0:
        tmp_mesh.flip_normals()

    # Weld sub-millimetre internal PCB/Radxa reference vertices (>18k polys) so GLB stays compact
    if len(tmp_mesh.polygons) > 18000 and bucket_name.startswith("Int_"):
        bm_dec = bmesh.new()
        bm_dec.from_mesh(tmp_mesh)
        bmesh.ops.remove_doubles(bm_dec, verts=bm_dec.verts[:], dist=0.0006)
        bm_dec.to_mesh(tmp_mesh)
        bm_dec.free()

    orig_slots = [ms.material for ms in obj.material_slots]
    skip_slot_indices = {
        i for i, sm in enumerate(orig_slots)
        if sm is not None and "komatsu chest screen" in sm.name.lower()
    }
    if not orig_slots and obj.active_material and "komatsu chest screen" in obj.active_material.name.lower():
        bpy.data.meshes.remove(tmp_mesh)
        continue

    mapped_mats = (
        [get_export_material(sm) for sm in orig_slots]
        if orig_slots
        else [get_export_material(obj.active_material)]
    )
    buckets.setdefault((pivot_node, bucket_name), []).append((obj.name, tmp_mesh, mapped_mats, skip_slot_indices))
    kept_parts += 1

exported_buckets = []
for (pivot_node, bucket_name), parts in sorted(buckets.items()):
    parent_obj = node_objs[pivot_node]
    bm_merged = bmesh.new()
    bm_merged.loops.layers.uv.new("UVMap")
    group_mats = []
    mat_to_slot = {}

    for orig_name, mdata, part_mats, skip_slots in parts:
        slot_remap = {}
        for i, emat in enumerate(part_mats):
            if i in skip_slots:
                continue
            if emat.name not in mat_to_slot:
                mat_to_slot[emat.name] = len(group_mats)
                group_mats.append(emat)
            slot_remap[i] = mat_to_slot[emat.name]

        bm_part = bmesh.new()
        bm_part.from_mesh(mdata)
        if skip_slots:
            del_faces = [f for f in bm_part.faces if int(f.material_index) in skip_slots]
            if del_faces:
                bmesh.ops.delete(bm_part, geom=del_faces, context="FACES")
        if len(bm_part.faces) == 0:
            bm_part.free()
            bpy.data.meshes.remove(mdata)
            continue

        uv_src = bm_part.loops.layers.uv.active
        if uv_src is None:
            uv_src = bm_part.loops.layers.uv.new("UVMap")
        elif uv_src.name != "UVMap":
            uv_dst = bm_part.loops.layers.uv.new("UVMap")
            for f in bm_part.faces:
                for l in f.loops:
                    l[uv_dst].uv = l[uv_src].uv
        for f in bm_part.faces:
            f.material_index = slot_remap.get(int(f.material_index), 0)

        tmp_part_mesh = bpy.data.meshes.new("_v3_bm_xfer")
        for gm in group_mats:
            tmp_part_mesh.materials.append(gm)
        bm_part.to_mesh(tmp_part_mesh)
        bm_part.free()
        bm_merged.from_mesh(tmp_part_mesh)
        bpy.data.meshes.remove(tmp_part_mesh)
        bpy.data.meshes.remove(mdata)

    if len(bm_merged.faces) == 0:
        bm_merged.free()
        continue
    bmesh.ops.triangulate(bm_merged, faces=bm_merged.faces[:])
    total_polys += len(bm_merged.faces)
    out_mesh = bpy.data.meshes.new(bucket_name)
    for gm in group_mats:
        out_mesh.materials.append(gm)
    bm_merged.to_mesh(out_mesh)
    bm_merged.free()
    out_mesh.validate()
    out_mesh.update()

    g_obj = bpy.data.objects.new(bucket_name, out_mesh)
    g_obj.parent = parent_obj
    exp_col.objects.link(g_obj)
    exported_buckets.append(bucket_name)

# Dedicated V3_FaceDisplay quad inside Display Bezel aperture (bound by robot-faces.ts)
face_mat = bpy.data.materials.new(name="V3_FaceDisplay_Mat")
face_mat.use_nodes = True
face_mat.use_backface_culling = False
f_bsdf = next(n for n in face_mat.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
f_bsdf.inputs["Base Color"].default_value = (0.04, 0.06, 0.10, 1.0)
f_bsdf.inputs["Metallic"].default_value = 0.0
f_bsdf.inputs["Roughness"].default_value = 0.22

x_front = 195.0
hw_y = 26.0
z_mid = 133.7 - SH_Z_ROBOT_MM
hh_z = 13.9
f_verts_bl = [
    tuple(cad_pt_to_bl_m((x_front, -hw_y, z_mid + hh_z))),
    tuple(cad_pt_to_bl_m((x_front, +hw_y, z_mid + hh_z))),
    tuple(cad_pt_to_bl_m((x_front, +hw_y, z_mid - hh_z))),
    tuple(cad_pt_to_bl_m((x_front, -hw_y, z_mid - hh_z))),
]
f_faces = [(0, 3, 2), (0, 2, 1)]
f_uvs = {0: (0.0, 1.0), 1: (1.0, 1.0), 2: (1.0, 0.0), 3: (0.0, 0.0)}

f_mesh = bpy.data.meshes.new("Int_Tex_V3_FaceDisplay")
f_mesh.from_pydata(f_verts_bl, [], f_faces)
f_mesh.materials.append(face_mat)
uv_layer = f_mesh.uv_layers.new(name="UVMap")
for poly in f_mesh.polygons:
    for li in poly.loop_indices:
        vi = f_mesh.loops[li].vertex_index
        uv_layer.data[li].uv = f_uvs[vi]
f_mesh.update()
f_obj = bpy.data.objects.new("V3_FaceDisplay", f_mesh)
f_obj.parent = robot_root
exp_col.objects.link(f_obj)

for other_sc in list(bpy.data.scenes):
    if other_sc != exp_sc:
        bpy.data.scenes.remove(other_sc)
exp_sc.view_layers[0].update()

raw_glb_path.parent.mkdir(parents=True, exist_ok=True)
bpy.ops.export_scene.gltf(
    filepath=str(raw_glb_path),
    export_format="GLB",
    export_yup=True,
    export_apply=False,
    export_texcoords=True,
    export_normals=True,
    export_materials="EXPORT",
)

report_path.write_text(json.dumps({
    "parts_count": kept_parts,
    "total_tris": total_polys,
    "pivots": sorted(node_objs.keys()),
    "buckets": exported_buckets,
}, indent=2), encoding="utf-8")
"""


def main() -> int:
    with tempfile.TemporaryDirectory(prefix="v3_studio_glb_") as tmpdir:
        tmp = Path(tmpdir)
        py_file = tmp / "export_v3.py"
        raw_glb = tmp / "v3_raw.glb"
        report_json = tmp / "report.json"
        py_file.write_text(BLENDER_SCRIPT, encoding="utf-8")

        subprocess.run(
            [
                str(BLENDER_BIN),
                "-b",
                str(BLEND_FILE),
                "--factory-startup",
                "--python",
                str(py_file),
                "--",
                str(raw_glb),
                str(V3_GEOMETRY_JSON),
                str(report_json),
            ],
            check=True,
        )

        subprocess.run(
            [
                str(GLTF_TRANSFORM),
                "meshopt",
                str(raw_glb),
                str(OUT_GLB),
                "--level",
                "medium",
            ],
            check=True,
        )

        report = json.loads(report_json.read_text(encoding="utf-8"))
        size_mb = OUT_GLB.stat().st_size / (1024 * 1024)
        ext_cnt = sum(1 for b in report["buckets"] if b.startswith("Ext_"))
        int_cnt = sum(1 for b in report["buckets"] if b.startswith("Int_"))
        print(
            f"Exported {OUT_GLB} ({size_mb:.2f} MB) | {report['total_tris']} tris | "
            f"{len(report['pivots'])} rig pivots | {ext_cnt} Ext + {int_cnt} Int buckets"
        )
    return 0


if __name__ == "__main__":
    sys.exit(main())
