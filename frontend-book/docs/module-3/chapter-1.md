---
sidebar_position: 7
title: Chapter 7 - NVIDIA Isaac Sim & Synthetic Data
description: "Learn to use NVIDIA Isaac Sim for photorealistic simulation and synthetic data generation for humanoid robotics"
---

# Chapter 7: NVIDIA Isaac Sim & Synthetic Data

## Overview

NVIDIA Isaac Sim is a powerful robotics simulator built on NVIDIA Omniverse, designed for developing, testing, and validating AI-based robotic applications. It provides photorealistic simulation environments that can generate synthetic data for training perception algorithms, enabling robots to learn in diverse and challenging scenarios without the need for physical hardware.

Isaac Sim leverages RTX ray tracing technology to create realistic lighting and materials, making it ideal for generating synthetic training data that can bridge the reality gap between simulation and the real world. This chapter will guide you through setting up Isaac Sim, creating simulation environments, and using domain randomization techniques to generate diverse training datasets.

## Concepts

### Isaac Sim Architecture

NVIDIA Isaac Sim is built on the NVIDIA Omniverse platform and integrates seamlessly with the broader Isaac ecosystem. It combines:

- **Omniverse USD**: Universal Scene Description for 3D scene representation
- **PhysX Engine**: Realistic physics simulation
- **RTX Ray Tracing**: Photorealistic rendering
- **ROS 2 Bridge**: Seamless integration with ROS 2

### Synthetic Data Generation

Synthetic data generation involves creating artificial datasets using simulation environments rather than collecting real-world data. This approach offers several advantages:

- Unlimited data collection without physical constraints
- Controlled environmental conditions
- Ground truth annotations automatically available
- Ability to simulate rare or dangerous scenarios

### Domain Randomization

Domain randomization is a technique where simulation parameters are randomly varied to create diverse training data. This includes:

- Lighting conditions (intensity, color temperature, shadows)
- Material properties (textures, colors, reflectivity)
- Environmental factors (weather, fog, particles)
- Camera parameters (noise, distortion, resolution)

## Examples

### Setting up Isaac Sim Environment

```python
# Example Python script to configure Isaac Sim
import omni
import carb
from pxr import UsdGeom, Gf, Sdf

def setup_isaac_sim_environment():
    """
    Configure Isaac Sim with randomized lighting and materials
    """
    # Get the USD stage
    stage = omni.usd.get_context().get_stage()

    # Add dome light with random intensity
    dome_light_path = Sdf.Path("/World/DomeLight")
    dome_light = UsdGeom.DomeLight.Define(stage, dome_light_path)
    dome_light.CreateIntensityAttr().Set(carb.float.random(500, 1500))
    dome_light.CreateColorAttr().Set(Gf.Vec3f(
        carb.float.random(0.8, 1.0),
        carb.float.random(0.8, 1.0),
        carb.float.random(0.9, 1.0)
    ))

    # Add environment map
    env_path = Sdf.Path("/World/Environment")
    env = UsdGeom.Cube.Define(stage, env_path)
    env.GetSizeAttr().Set(1000)

def add_random_objects():
    """
    Add randomly positioned and textured objects to the scene
    """
    stage = omni.usd.get_context().get_stage()

    for i in range(10):
        obj_path = Sdf.Path(f"/World/Object_{i}")
        cube = UsdGeom.Cube.Define(stage, obj_path)

        # Random position
        x = carb.float.random(-5, 5)
        y = carb.float.random(-5, 5)
        z = carb.float.random(0.5, 2.0)
        cube.AddTranslateOp().Set(Gf.Vec3d(x, y, z))

        # Random rotation
        rot_x = carb.float.random(0, 360)
        rot_y = carb.float.random(0, 360)
        rot_z = carb.float.random(0, 360)
        cube.AddRotateXYZOp().Set(Gf.Vec3f(rot_x, rot_y, rot_z))

        # Random scale
        scale = carb.float.random(0.5, 2.0)
        cube.AddScaleOp().Set(Gf.Vec3f(scale, scale, scale))

def configure_synthetic_data_generation():
    """
    Set up synthetic data generation pipeline
    """
    # Enable RGB camera
    # Enable depth sensor
    # Enable segmentation masks
    # Enable bounding boxes

    # Configure output format
    config = {
        'rgb_output': True,
        'depth_output': True,
        'seg_output': True,
        'bbox_output': True,
        'format': 'KITTI',
        'save_dir': '/workspace/synthetic_data'
    }

    return config
```

### Domain Randomization Script

```python
import numpy as np
import random
from pxr import UsdShade, Sdf, UsdGeom
import omni
import carb

class DomainRandomizer:
    def __init__(self):
        self.stage = omni.usd.get_context().get_stage()
        self.material_variations = []

    def randomize_lighting(self):
        """Randomize lighting conditions"""
        lights = [prim for prim in self.stage.Traverse() if prim.IsA(UsdGeom.DistantLight)]

        for light in lights:
            prim = self.stage.GetPrimAtPath(light.GetPath())

            # Randomize intensity
            intensity_attr = prim.GetAttribute('inputs:intensity')
            if intensity_attr:
                new_intensity = carb.float.random(100, 2000)
                intensity_attr.Set(new_intensity)

            # Randomize color
            color_attr = prim.GetAttribute('inputs:color')
            if color_attr:
                r = carb.float.random(0.5, 1.0)
                g = carb.float.random(0.5, 1.0)
                b = carb.float.random(0.8, 1.0)
                color_attr.Set(Gf.Vec3f(r, g, b))

    def randomize_materials(self):
        """Randomize material properties"""
        # Find all materials in the scene
        materials = [prim for prim in self.stage.Traverse() if prim.IsA(UsdShade.Material)]

        for mat in materials:
            # Create shader variations
            shader = UsdShade.Shader(mat.GetChildren()[0])

            # Randomize albedo
            albedo_input = shader.GetInput('diffuse_color_constant')
            if albedo_input:
                r = carb.float.random(0.1, 1.0)
                g = carb.float.random(0.1, 1.0)
                b = carb.float.random(0.1, 1.0)
                albedo_input.Set(Gf.Vec3f(r, g, b))

            # Randomize roughness
            roughness_input = shader.GetInput('roughness_constant')
            if roughness_input:
                roughness = carb.float.random(0.1, 0.9)
                roughness_input.Set(roughness)

            # Randomize metallic
            metallic_input = shader.GetInput('metallic_constant')
            if metallic_input:
                metallic = carb.float.random(0.0, 0.8)
                metallic_input.Set(metallic)

    def randomize_camera_parameters(self):
        """Randomize camera intrinsic parameters"""
        # Randomize focal length, sensor size, noise
        camera_params = {
            'focal_length': carb.float.random(18, 55),
            'sensor_width': carb.float.random(24, 36),
            'sensor_height': carb.float.random(16, 24),
            'noise_level': carb.float.random(0.0, 0.05),
            'distortion': carb.float.random(0.0, 0.1)
        }
        return camera_params

    def apply_randomization(self):
        """Apply all domain randomization effects"""
        self.randomize_lighting()
        self.randomize_materials()

        # Save current frame with randomized parameters
        # This would typically trigger a render in Isaac Sim

        print("Domain randomization applied successfully")

def setup_synthetic_dataset_pipeline():
    """
    Complete pipeline for synthetic data generation
    """
    # Initialize Isaac Sim environment
    setup_isaac_sim_environment()
    add_random_objects()

    # Create domain randomizer
    randomizer = DomainRandomizer()

    # Generate dataset with variations
    dataset_config = configure_synthetic_data_generation()

    # Loop to generate multiple variations
    num_samples = 1000
    for i in range(num_samples):
        # Apply domain randomization
        randomizer.apply_randomization()

        # Capture synthetic data
        # This would typically involve triggering renders and saving data
        print(f"Generated sample {i+1}/{num_samples}")

        # Reset randomization for next iteration
        # Reset scene slightly for variety
        if i % 100 == 0:
            print(f"Completed {i+1} samples")

    print(f"Synthetic dataset generation complete: {num_samples} samples")
```

## Hands-on

### Exercise 1: Create a Basic Isaac Sim Scene

Create a simple Isaac Sim scene with domain randomization:

```python
# Exercise: Create a basic scene with randomized objects
import omni
import carb
from pxr import UsdGeom, Gf, Sdf

def create_basic_scene():
    """
    Create a basic Isaac Sim scene with domain randomization
    """
    # Get the USD stage
    stage = omni.usd.get_context().get_stage()

    # Create ground plane
    ground_path = Sdf.Path("/World/GroundPlane")
    ground_plane = UsdGeom.Mesh.Define(stage, ground_path)
    # Configure ground plane properties

    # Add dome light
    dome_light_path = Sdf.Path("/World/DomeLight")
    dome_light = UsdGeom.DomeLight.Define(stage, dome_light_path)
    dome_light.CreateIntensityAttr().Set(1000)
    dome_light.CreateColorAttr().Set(Gf.Vec3f(0.9, 0.9, 1.0))

    # Add a few basic objects with random properties
    for i in range(5):
        obj_path = Sdf.Path(f"/World/Object_{i}")
        cube = UsdGeom.Cube.Define(stage, obj_path)

        # Random position on ground
        x = carb.float.random(-3, 3)
        y = carb.float.random(-3, 3)
        z = 0.5  # Half the cube size to sit on ground
        cube.AddTranslateOp().Set(Gf.Vec3d(x, y, z))

        # Random size
        size = carb.float.random(0.5, 2.0)
        cube.GetSizeAttr().Set(size)

        # Random color
        r = carb.float.random(0.2, 1.0)
        g = carb.float.random(0.2, 1.0)
        b = carb.float.random(0.2, 1.0)
        # Color would be set through material assignment

    print("Basic Isaac Sim scene created with 5 randomized objects")

def setup_sensor_suite():
    """
    Add sensors for synthetic data collection
    """
    # Add RGB camera
    camera_path = Sdf.Path("/World/Camera")
    camera = UsdGeom.Camera.Define(omni.usd.get_context().get_stage(), camera_path)
    camera.GetFocalLengthAttr().Set(24.0)
    camera.GetHorizontalApertureAttr().Set(36.0)
    camera.GetVerticalApertureAttr().Set(24.0)

    # Position camera
    camera_prim = omni.usd.get_context().get_stage().GetPrimAtPath(camera_path)
    xform_api = UsdGeom.Xformable(camera_prim)
    xform_api.AddTranslateOp().Set(Gf.Vec3d(0, -5, 2))
    xform_api.AddRotateXYZOp().Set(Gf.Vec3f(0, 30, 0))  # Look towards center

    print("RGB camera added to scene")

def run_synthetic_data_collection():
    """
    Run the synthetic data collection process
    """
    create_basic_scene()
    setup_sensor_suite()

    # Initialize domain randomizer
    randomizer = DomainRandomizer()

    # Generate a small dataset
    for i in range(10):  # Small sample for exercise
        randomizer.apply_randomization()
        # In real scenario: capture image and save with annotations
        print(f"Captured sample {i+1}/10")

    print("Synthetic data collection exercise complete!")
```

### Exercise 2: Domain Randomization Pipeline

Implement a complete domain randomization pipeline:

```python
import json
import os
from datetime import datetime

class IsaacSimDatasetGenerator:
    def __init__(self, output_dir="/workspace/synthetic_data"):
        self.output_dir = output_dir
        self.scene_config = {}
        self.stats = {
            'samples_generated': 0,
            'variations_applied': 0,
            'start_time': datetime.now()
        }

        # Create output directory
        os.makedirs(output_dir, exist_ok=True)

    def configure_scene(self, scene_params):
        """
        Configure scene parameters
        """
        self.scene_config = {
            'environment': scene_params.get('environment', 'indoor'),
            'object_count': scene_params.get('object_count', 10),
            'lighting_conditions': scene_params.get('lighting_conditions', ['normal']),
            'camera_positions': scene_params.get('camera_positions', [(0, -5, 2)]),
            'domain_ranges': scene_params.get('domain_ranges', {
                'light_intensity': (500, 1500),
                'object_scale': (0.5, 2.0),
                'material_roughness': (0.1, 0.9),
                'camera_noise': (0.0, 0.05)
            })
        }

    def generate_sample(self, sample_id):
        """
        Generate a single synthetic data sample
        """
        # Apply domain randomization
        randomizer = DomainRandomizer()
        randomizer.apply_randomization()

        # Simulate sensor data capture
        sample_data = {
            'sample_id': sample_id,
            'timestamp': str(datetime.now()),
            'scene_config': self.scene_config,
            'objects_in_scene': self.scene_config['object_count'],
            'lighting_condition': 'randomized',
            'camera_config': randomizer.randomize_camera_parameters()
        }

        # Save synthetic data (in real scenario, this would save actual images and annotations)
        sample_path = os.path.join(self.output_dir, f"sample_{sample_id:06d}")
        os.makedirs(sample_path, exist_ok=True)

        # Save metadata
        with open(os.path.join(sample_path, "metadata.json"), 'w') as f:
            json.dump(sample_data, f, indent=2)

        # In real scenario: save RGB, depth, segmentation, bounding boxes
        # with open(os.path.join(sample_path, "rgb.png"), 'wb') as f:
        #     # Save RGB image
        # with open(os.path.join(sample_path, "depth.exr"), 'wb') as f:
        #     # Save depth data
        # with open(os.path.join(sample_path, "segmentation.png"), 'wb') as f:
        #     # Save segmentation mask
        # with open(os.path.join(sample_path, "labels.json"), 'w') as f:
        #     # Save bounding box labels

        self.stats['samples_generated'] += 1

        return sample_data

    def generate_dataset(self, num_samples=1000):
        """
        Generate complete synthetic dataset
        """
        print(f"Starting synthetic dataset generation: {num_samples} samples")

        for i in range(num_samples):
            sample_data = self.generate_sample(i)

            if (i + 1) % 100 == 0:
                print(f"Progress: {i + 1}/{num_samples} samples generated")

        # Save final statistics
        stats_path = os.path.join(self.output_dir, "generation_stats.json")
        self.stats['end_time'] = datetime.now()
        self.stats['duration'] = str(self.stats['end_time'] - self.stats['start_time'])

        with open(stats_path, 'w') as f:
            json.dump(self.stats, f, indent=2)

        print(f"Dataset generation complete!")
        print(f"Generated {self.stats['samples_generated']} samples")
        print(f"Total time: {self.stats['duration']}")
        print(f"Output saved to: {self.output_dir}")

# Usage example
def run_complete_exercise():
    """
    Run the complete synthetic data generation exercise
    """
    # Create dataset generator
    generator = IsaacSimDatasetGenerator(output_dir="./synthetic_robotics_data")

    # Configure scene
    scene_params = {
        'environment': 'warehouse',
        'object_count': 15,
        'lighting_conditions': ['morning', 'noon', 'evening'],
        'camera_positions': [(0, -5, 2), (3, -4, 1.5), (-2, -6, 2.5)],
        'domain_ranges': {
            'light_intensity': (300, 2000),
            'object_scale': (0.3, 3.0),
            'material_roughness': (0.0, 1.0),
            'camera_noise': (0.0, 0.1)
        }
    }

    generator.configure_scene(scene_params)

    # Generate a small dataset for the exercise
    generator.generate_dataset(num_samples=50)  # Smaller number for exercise

    print("Exercise 2 complete: Domain randomization pipeline implemented!")

# Run the exercise
# run_complete_exercise()
```

## Summary

NVIDIA Isaac Sim provides a powerful platform for generating synthetic training data for robotics applications. Through photorealistic simulation and domain randomization techniques, you can create diverse datasets that help bridge the reality gap between simulation and real-world deployment.

Key takeaways from this chapter:
- Isaac Sim leverages RTX ray tracing for photorealistic simulation
- Synthetic data generation eliminates physical constraints on data collection
- Domain randomization creates diverse training scenarios
- Automated annotation makes synthetic data particularly valuable
- Proper configuration of simulation parameters is crucial for effective training

These techniques are essential for training robust perception systems that can generalize from simulation to reality, reducing the need for extensive real-world data collection and testing.