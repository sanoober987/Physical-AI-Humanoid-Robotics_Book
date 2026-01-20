---
sidebar_position: 3
title: Chapter 3 - Physics Simulation with Gazebo
description: "Learn to use Gazebo for physics-based simulation of humanoid robots with realistic physics and world modeling"
---

# Chapter 3: Physics Simulation with Gazebo

## Overview

Gazebo is a powerful physics-based simulation engine widely used in robotics research and development. It provides realistic physics simulation, high-quality graphics rendering, and support for various sensors, making it an essential tool for testing and validating humanoid robot designs before deploying them in the real world.

Gazebo simulates the dynamics of rigid bodies, including gravity, friction, collisions, and joint constraints. For humanoid robots, this enables researchers and engineers to test complex locomotion algorithms, evaluate control strategies, and validate sensor configurations in a safe and repeatable environment.

This chapter covers the fundamentals of Gazebo simulation, from basic world creation to loading and simulating humanoid robots with realistic physics. You'll learn how to set up simulation environments, configure physics parameters, and integrate with ROS 2 for seamless robot simulation.

## Concepts

### Gazebo Architecture

Gazebo follows a client-server architecture that separates the physics simulation from the user interface:

- **Gazebo Server (gzserver)**: Runs the physics simulation, handles sensor updates, and processes commands
- **Gazebo Client (gzclient)**: Provides the graphical user interface for visualization and interaction
- **Gazebo Transport**: Message-based communication system for inter-process communication
- **Plugins**: Extensible components that add functionality to models, sensors, and the world

### Physics Simulation Fundamentals

Gazebo's physics simulation is based on several key concepts:

- **Collision Detection**: Algorithms to detect when objects intersect
- **Contact Dynamics**: Calculating forces when objects make contact
- **Joint Constraints**: Defining how parts of a robot can move relative to each other
- **Material Properties**: Density, friction coefficients, and restitution coefficients
- **Gravity and External Forces**: Environmental forces affecting the simulation

### World Modeling

Gazebo worlds are defined using SDF (Simulation Description Format), which allows you to specify:

- **Environment Geometry**: Static and dynamic objects in the world
- **Physics Properties**: Gravity, air density, and other environmental parameters
- **Models**: Robots, objects, and other entities in the simulation
- **Lights**: Directional, point, and spot lights for visualization
- **Plugins**: Custom functionality attached to the world

### URDF Integration

Gazebo seamlessly integrates with ROS 2 through URDF (Unified Robot Description Format):

- **URDF to SDF Conversion**: Automatic conversion of URDF robot descriptions
- **Joint Control**: Integration with ROS 2 controllers for joint actuation
- **Sensor Plugins**: Bridging simulated sensors to ROS 2 topics
- **TF Broadcasting**: Automatic transformation publishing for robot state

## Examples

### Basic Gazebo World File

```xml
<?xml version="1.0"?>
<sdf version="1.7">
  <world name="humanoid_simulation">
    <!-- Physics properties -->
    <physics type="ode">
      <gravity>0 0 -9.8</gravity>
      <max_step_size>0.001</max_step_size>
      <real_time_factor>1.0</real_time_factor>
      <real_time_update_rate>1000</real_time_update_rate>
    </physics>

    <!-- GUI Configuration -->
    <gui fullscreen="0">
      <camera name="user_camera">
        <pose>-5 -5 3 0 0.5 1.5707</pose>
      </camera>
    </gui>

    <!-- Ground Plane -->
    <include>
      <uri>model://ground_plane</uri>
    </include>

    <!-- Sun Light -->
    <include>
      <uri>model://sun</uri>
    </include>

    <!-- Simple Box Object -->
    <model name="box">
      <pose>2 0 0.5 0 0 0</pose>
      <link name="link">
        <collision name="collision">
          <geometry>
            <box>
              <size>1 1 1</size>
            </box>
          </geometry>
        </collision>
        <visual name="visual">
          <geometry>
            <box>
              <size>1 1 1</size>
            </box>
          </geometry>
          <material>
            <ambient>0.8 0.2 0.1 1</ambient>
            <diffuse>0.8 0.2 0.1 1</diffuse>
          </material>
        </visual>
        <inertial>
          <mass>1.0</mass>
          <inertia>
            <ixx>0.1667</ixx>
            <ixy>0</ixy>
            <ixz>0</ixz>
            <iyy>0.1667</iyy>
            <iyz>0</iyz>
            <izz>0.1667</izz>
          </inertia>
        </inertial>
      </link>
    </model>

    <!-- Include a robot (will be loaded separately) -->
    <!-- The robot will be loaded via ROS 2 or spawn command -->

  </world>
</sdf>
```

### Loading Humanoid Robot from URDF

```xml
<!-- Example URDF snippet for a simple humanoid leg -->
<?xml version="1.0"?>
<robot name="simple_humanoid_leg">
  <!-- Base Link -->
  <link name="base_link">
    <visual>
      <geometry>
        <box size="0.1 0.1 0.1"/>
      </geometry>
      <material name="blue">
        <color rgba="0 0 1 1"/>
      </material>
    </visual>
    <collision>
      <geometry>
        <box size="0.1 0.1 0.1"/>
      </geometry>
    </collision>
    <inertial>
      <mass value="1.0"/>
      <inertia ixx="0.001" ixy="0" ixz="0" iyy="0.001" iyz="0" izz="0.001"/>
    </inertial>
  </link>

  <!-- Hip Joint -->
  <joint name="hip_joint" type="revolute">
    <parent link="base_link"/>
    <child link="thigh_link"/>
    <origin xyz="0 0 -0.1" rpy="0 0 0"/>
    <axis xyz="0 1 0"/>
    <limit lower="-1.57" upper="1.57" effort="100" velocity="1"/>
  </joint>

  <!-- Thigh Link -->
  <link name="thigh_link">
    <visual>
      <geometry>
        <cylinder radius="0.05" length="0.3"/>
      </geometry>
      <origin xyz="0 0 -0.15" rpy="1.57 0 0"/>
      <material name="red">
        <color rgba="1 0 0 1"/>
      </material>
    </visual>
    <collision>
      <geometry>
        <cylinder radius="0.05" length="0.3"/>
      </geometry>
      <origin xyz="0 0 -0.15" rpy="1.57 0 0"/>
    </collision>
    <inertial>
      <mass value="0.5"/>
      <inertia ixx="0.005" ixy="0" ixz="0" iyy="0.005" iyz="0" izz="0.001"/>
    </inertial>
  </link>

  <!-- Knee Joint -->
  <joint name="knee_joint" type="revolute">
    <parent link="thigh_link"/>
    <child link="shank_link"/>
    <origin xyz="0 0 -0.3" rpy="0 0 0"/>
    <axis xyz="0 1 0"/>
    <limit lower="0" upper="2.35" effort="100" velocity="1"/>
  </joint>

  <!-- Shank Link -->
  <link name="shank_link">
    <visual>
      <geometry>
        <cylinder radius="0.04" length="0.3"/>
      </geometry>
      <origin xyz="0 0 -0.15" rpy="1.57 0 0"/>
      <material name="green">
        <color rgba="0 1 0 1"/>
      </material>
    </visual>
    <collision>
      <geometry>
        <cylinder radius="0.04" length="0.3"/>
      </geometry>
      <origin xyz="0 0 -0.15" rpy="1.57 0 0"/>
    </collision>
    <inertial>
      <mass value="0.4"/>
      <inertia ixx="0.004" ixy="0" ixz="0" iyy="0.004" iyz="0" izz="0.001"/>
    </inertial>
  </link>

  <!-- Ankle Joint -->
  <joint name="ankle_joint" type="revolute">
    <parent link="shank_link"/>
    <child link="foot_link"/>
    <origin xyz="0 0 -0.3" rpy="0 0 0"/>
    <axis xyz="0 1 0"/>
    <limit lower="-0.78" upper="0.78" effort="100" velocity="1"/>
  </joint>

  <!-- Foot Link -->
  <link name="foot_link">
    <visual>
      <geometry>
        <box size="0.2 0.1 0.05"/>
      </geometry>
      <material name="yellow">
        <color rgba="1 1 0 1"/>
      </material>
    </visual>
    <collision>
      <geometry>
        <box size="0.2 0.1 0.05"/>
      </geometry>
    </collision>
    <inertial>
      <mass value="0.3"/>
      <inertia ixx="0.001" ixy="0" ixz="0" iyy="0.003" iyz="0" izz="0.003"/>
    </inertial>
  </link>

  <!-- Gazebo-specific extensions -->
  <gazebo reference="base_link">
    <mu1>0.2</mu1>
    <mu2>0.2</mu2>
    <material>Gazebo/Blue</material>
  </gazebo>

  <gazebo reference="thigh_link">
    <mu1>0.2</mu1>
    <mu2>0.2</mu2>
    <material>Gazebo/Red</material>
  </gazebo>

  <gazebo reference="shank_link">
    <mu1>0.2</mu1>
    <mu2>0.2</mu2>
    <material>Gazebo/Green</material>
  </gazebo>

  <gazebo reference="foot_link">
    <mu1>0.8</mu1>
    <mu2>0.8</mu2>
    <material>Gazebo/Yellow</material>
  </gazebo>

  <!-- Transmission for ROS 2 control -->
  <transmission name="hip_transmission" type="transmission_interface/SimpleTransmission">
    <actuator name="hip_motor"/>
    <joint name="hip_joint"/>
    <mechanicalReduction>1</mechanicalReduction>
  </transmission>

  <transmission name="knee_transmission" type="transmission_interface/SimpleTransmission">
    <actuator name="knee_motor"/>
    <joint name="knee_joint"/>
    <mechanicalReduction>1</mechanicalReduction>
  </transmission>

  <transmission name="ankle_transmission" type="transmission_interface/SimpleTransmission">
    <actuator name="ankle_motor"/>
    <joint name="ankle_joint"/>
    <mechanicalReduction>1</mechanicalReduction>
  </transmission>
</robot>
```

### Gazebo Launch File for Humanoid Simulation

```xml
<!-- launch/humanoid_gazebo.launch.py -->
<launch>
  <!-- Arguments -->
  <arg name="world" default="empty" description="Choose one of: empty, willowgarage, maze, ..."/>
  <arg name="paused" default="false" description="Starts gazebo in paused mode"/>
  <arg name="use_sim_time" default="true" description="Use simulation time for robot controllers"/>

  <!-- Set environment variable for ROS 2 to use SIM time -->
  <env name="USE_SIM_TIME" value="$(var use_sim_time)"/>

  <!-- Start Gazebo server -->
  <node name="gzserver" pkg="gazebo_ros" exec="gzserver" args="$(find-pkg-share my_humanoid_description)/worlds/humanoid_world.sdf -u">
    <param name="use_sim_time" value="$(var use_sim_time)"/>
    <param name="world_name" value="$(var world)"/>
    <param name="paused" value="$(var paused)"/>
  </node>

  <!-- Start Gazebo client -->
  <node name="gzclient" pkg="gazebo_ros" exec="gzclient" if="$(eval not gui)"/>

  <!-- Spawn robot in Gazebo -->
  <node name="spawn_robot" pkg="gazebo_ros" exec="spawn_entity.py"
        args="-entity simple_humanoid -file $(find-pkg-share my_humanoid_description)/urdf/simple_humanoid.urdf"/>

  <!-- Robot State Publisher -->
  <node pkg="robot_state_publisher" exec="robot_state_publisher" name="robot_state_publisher">
    <param name="use_sim_time" value="$(var use_sim_time)"/>
    <param name="robot_description" value="$(file $(find-pkg-share my_humanoid_description)/urdf/simple_humanoid.urdf)"/>
  </node>

  <!-- Joint State Publisher (for simulation) -->
  <node pkg="joint_state_publisher" exec="joint_state_publisher" name="joint_state_publisher">
    <param name="use_sim_time" value="$(var use_sim_time)"/>
  </node>

</launch>
```

### Python Script to Control Robot in Simulation

```python
#!/usr/bin/env python3
# robot_controller.py
import rclpy
from rclpy.node import Node
from std_msgs.msg import Float64MultiArray
from sensor_msgs.msg import JointState
from builtin_interfaces.msg import Duration

class GazeboRobotController(Node):
    def __init__(self):
        super().__init__('gazebo_robot_controller')

        # Publisher for joint commands
        self.joint_cmd_pub = self.create_publisher(
            Float64MultiArray,
            '/joint_commands',
            10
        )

        # Subscriber for joint states
        self.joint_state_sub = self.create_subscription(
            JointState,
            '/joint_states',
            self.joint_state_callback,
            10
        )

        # Timer for sending commands
        self.timer = self.create_timer(0.1, self.control_loop)

        # Joint names for the humanoid
        self.joint_names = [
            'hip_joint',
            'knee_joint',
            'ankle_joint'
        ]

        # Initialize target positions
        self.target_positions = [0.0, 0.0, 0.0]  # radians
        self.current_positions = [0.0, 0.0, 0.0]

        self.get_logger().info('Gazebo Robot Controller initialized')

    def joint_state_callback(self, msg):
        """Handle joint state messages from Gazebo"""
        for i, name in enumerate(self.joint_names):
            try:
                idx = msg.name.index(name)
                self.current_positions[i] = msg.position[idx]
            except ValueError:
                # Joint not found in message
                pass

    def control_loop(self):
        """Main control loop"""
        # Example: Simple sinusoidal motion
        import math
        current_time = self.get_clock().now().nanoseconds / 1e9

        # Create oscillating motion for joints
        self.target_positions[0] = 0.5 * math.sin(current_time)  # hip
        self.target_positions[1] = 0.3 * math.sin(current_time * 1.2)  # knee
        self.target_positions[2] = 0.2 * math.sin(current_time * 1.5)  # ankle

        # Publish joint commands
        cmd_msg = Float64MultiArray()
        cmd_msg.data = self.target_positions
        self.joint_cmd_pub.publish(cmd_msg)

        # Log current positions
        self.get_logger().debug(
            f'Joints: hip={self.current_positions[0]:.2f}, '
            f'knee={self.current_positions[1]:.2f}, '
            f'ankle={self.current_positions[2]:.2f}'
        )

def main(args=None):
    rclpy.init(args=args)

    controller = GazeboRobotController()

    try:
        rclpy.spin(controller)
    except KeyboardInterrupt:
        controller.get_logger().info('Shutting down controller...')
    finally:
        controller.destroy_node()
        rclpy.shutdown()

if __name__ == '__main__':
    main()
```

### Gazebo Plugin for Custom Control

```cpp
// custom_control_plugin.cpp
#include <gazebo/common/Plugin.hh>
#include <gazebo/physics/physics.hh>
#include <gazebo/transport/transport.hh>
#include <gazebo/msgs/msgs.hh>
#include <ros/ros.h>
#include <std_msgs/Float64MultiArray.h>
#include <thread>

namespace gazebo
{
class CustomControlPlugin : public ModelPlugin
{
public:
    void Load(physics::ModelPtr _model, sdf::ElementPtr _sdf)
    {
        // Store the model pointer for convenience
        this->model = _model;

        // Get the joints by name
        this->hipJoint = _model->GetJoint("hip_joint");
        this->kneeJoint = _model->GetJoint("knee_joint");
        this->ankleJoint = _model->GetJoint("ankle_joint");

        if (!this->hipJoint || !this->kneeJoint || !this->ankleJoint)
        {
            gzerr << "One or more joints not found!" << std::endl;
            return;
        }

        // Initialize ROS
        if (!ros::isInitialized())
        {
            int argc = 0;
            char** argv = NULL;
            ros::init(argc, argv, "gazebo_custom_control",
                     ros::init_options::NoSigintHandler);
        }

        // Create ROS node handle
        this->rosNode.reset(new ros::NodeHandle("gazebo_ros"));

        // Subscribe to joint command topic
        this->rosSub = this->rosNode->subscribe(
            "/joint_commands", 1000,
            &CustomControlPlugin::OnJointCmd, this);

        // Connect to Gazebo's pre-update event
        this->updateConnection = event::Events::ConnectWorldUpdateBegin(
            std::bind(&CustomControlPlugin::OnUpdate, this));

        gzdbg << "Custom Control Plugin loaded for model: "
              << _model->GetName() << std::endl;
    }

private:
    void OnJointCmd(const std_msgs::Float64MultiArray::ConstPtr& msg)
    {
        if (msg->data.size() >= 3)
        {
            std::lock_guard<std::mutex> lock(this->mutex);
            this->targetPositions[0] = msg->data[0];  // hip
            this->targetPositions[1] = msg->data[1];  // knee
            this->targetPositions[2] = msg->data[2];  // ankle
        }
    }

    void OnUpdate()
    {
        std::lock_guard<std::mutex> lock(this->mutex);

        // Apply position control to joints
        if (this->hipJoint)
            this->hipJoint->SetPosition(0, this->targetPositions[0]);

        if (this->kneeJoint)
            this->kneeJoint->SetPosition(0, this->targetPositions[1]);

        if (this->ankleJoint)
            this->ankleJoint->SetPosition(0, this->targetPositions[2]);
    }

private:
    physics::ModelPtr model;
    physics::JointPtr hipJoint;
    physics::JointPtr kneeJoint;
    physics::JointPtr ankleJoint;
    event::ConnectionPtr updateConnection;

    std::unique_ptr<ros::NodeHandle> rosNode;
    ros::Subscriber rosSub;

    std::array<double, 3> targetPositions = {{0, 0, 0}};
    std::mutex mutex;
};

// Register this plugin with the simulator
GZ_REGISTER_MODEL_PLUGIN(CustomControlPlugin)
}
```

## Hands-on

### Exercise 1: Create a Simple Humanoid Model

Create a basic humanoid model and simulate it in Gazebo:

```bash
#!/bin/bash
# Exercise 1: Create and simulate a simple humanoid model

echo "Setting up Gazebo simulation environment..."

# Create the URDF directory structure
mkdir -p ~/ros2_ws/src/my_humanoid_description/urdf
mkdir -p ~/ros2_ws/src/my_humanoid_description/worlds
mkdir -p ~/ros2_ws/src/my_humanoid_description/launch

# Create a simple humanoid URDF file
cat > ~/ros2_ws/src/my_humanoid_description/urdf/simple_humanoid.urdf << 'EOF'
<?xml version="1.0"?>
<robot name="simple_humanoid">
  <!-- Torso -->
  <link name="torso">
    <visual>
      <geometry>
        <box size="0.3 0.2 0.5"/>
      </geometry>
      <material name="gray">
        <color rgba="0.5 0.5 0.5 1"/>
      </material>
    </visual>
    <collision>
      <geometry>
        <box size="0.3 0.2 0.5"/>
      </geometry>
    </collision>
    <inertial>
      <mass value="5.0"/>
      <inertia ixx="0.2" ixy="0" ixz="0" iyy="0.3" iyz="0" izz="0.1"/>
    </inertial>
  </link>

  <!-- Head -->
  <joint name="neck_joint" type="revolute">
    <parent link="torso"/>
    <child link="head"/>
    <origin xyz="0 0 0.3" rpy="0 0 0"/>
    <axis xyz="0 1 0"/>
    <limit lower="-0.5" upper="0.5" effort="10" velocity="1"/>
  </joint>

  <link name="head">
    <visual>
      <geometry>
        <sphere radius="0.1"/>
      </geometry>
      <material name="skin">
        <color rgba="1 0.8 0.6 1"/>
      </material>
    </visual>
    <collision>
      <geometry>
        <sphere radius="0.1"/>
      </geometry>
    </collision>
    <inertial>
      <mass value="1.0"/>
      <inertia ixx="0.004" ixy="0" ixz="0" iyy="0.004" iyz="0" izz="0.004"/>
    </inertial>
  </link>

  <!-- Left Arm -->
  <joint name="left_shoulder_pitch" type="revolute">
    <parent link="torso"/>
    <child link="left_upper_arm"/>
    <origin xyz="0.2 0.15 0" rpy="0 0 0"/>
    <axis xyz="1 0 0"/>
    <limit lower="-1.57" upper="1.57" effort="10" velocity="1"/>
  </joint>

  <link name="left_upper_arm">
    <visual>
      <geometry>
        <cylinder radius="0.05" length="0.3"/>
      </geometry>
      <origin xyz="0 0 -0.15" rpy="1.57 0 0"/>
      <material name="blue">
        <color rgba="0 0 1 1"/>
      </material>
    </visual>
    <collision>
      <geometry>
        <cylinder radius="0.05" length="0.3"/>
      </geometry>
      <origin xyz="0 0 -0.15" rpy="1.57 0 0"/>
    </collision>
    <inertial>
      <mass value="0.8"/>
      <inertia ixx="0.006" ixy="0" ixz="0" iyy="0.006" iyz="0" izz="0.001"/>
    </inertial>
  </link>

  <joint name="left_elbow" type="revolute">
    <parent link="left_upper_arm"/>
    <child link="left_lower_arm"/>
    <origin xyz="0 0 -0.3" rpy="0 0 0"/>
    <axis xyz="1 0 0"/>
    <limit lower="-1.57" upper="1.57" effort="10" velocity="1"/>
  </joint>

  <link name="left_lower_arm">
    <visual>
      <geometry>
        <cylinder radius="0.04" length="0.25"/>
      </geometry>
      <origin xyz="0 0 -0.125" rpy="1.57 0 0"/>
      <material name="blue">
        <color rgba="0 0 1 1"/>
      </material>
    </visual>
    <collision>
      <geometry>
        <cylinder radius="0.04" length="0.25"/>
      </geometry>
      <origin xyz="0 0 -0.125" rpy="1.57 0 0"/>
    </collision>
    <inertial>
      <mass value="0.5"/>
      <inertia ixx="0.003" ixy="0" ixz="0" iyy="0.003" iyz="0" izz="0.001"/>
    </inertial>
  </link>

  <!-- Left Leg -->
  <joint name="left_hip_pitch" type="revolute">
    <parent link="torso"/>
    <child link="left_thigh"/>
    <origin xyz="0.05 -0.1 -0.25" rpy="0 0 0"/>
    <axis xyz="1 0 0"/>
    <limit lower="-1.57" upper="0.78" effort="50" velocity="1"/>
  </joint>

  <link name="left_thigh">
    <visual>
      <geometry>
        <cylinder radius="0.06" length="0.4"/>
      </geometry>
      <origin xyz="0 0 -0.2" rpy="1.57 0 0"/>
      <material name="red">
        <color rgba="1 0 0 1"/>
      </material>
    </visual>
    <collision>
      <geometry>
        <cylinder radius="0.06" length="0.4"/>
      </geometry>
      <origin xyz="0 0 -0.2" rpy="1.57 0 0"/>
    </collision>
    <inertial>
      <mass value="1.5"/>
      <inertia ixx="0.02" ixy="0" ixz="0" iyy="0.02" iyz="0" izz="0.002"/>
    </inertial>
  </link>

  <joint name="left_knee" type="revolute">
    <parent link="left_thigh"/>
    <child link="left_shank"/>
    <origin xyz="0 0 -0.4" rpy="0 0 0"/>
    <axis xyz="1 0 0"/>
    <limit lower="0" upper="2.35" effort="50" velocity="1"/>
  </joint>

  <link name="left_shank">
    <visual>
      <geometry>
        <cylinder radius="0.05" length="0.4"/>
      </geometry>
      <origin xyz="0 0 -0.2" rpy="1.57 0 0"/>
      <material name="red">
        <color rgba="1 0 0 1"/>
      </material>
    </visual>
    <collision>
      <geometry>
        <cylinder radius="0.05" length="0.4"/>
      </geometry>
      <origin xyz="0 0 -0.2" rpy="1.57 0 0"/>
    </collision>
    <inertial>
      <mass value="1.2"/>
      <inertia ixx="0.016" ixy="0" ixz="0" iyy="0.016" iyz="0" izz="0.001"/>
    </inertial>
  </link>

  <!-- Gazebo-specific extensions -->
  <gazebo reference="torso">
    <mu1>0.2</mu1>
    <mu2>0.2</mu2>
    <material>Gazebo/Gray</material>
  </gazebo>

  <gazebo reference="head">
    <mu1>0.1</mu1>
    <mu2>0.1</mu2>
    <material>Gazebo/Yellow</material>
  </gazebo>

  <gazebo reference="left_upper_arm">
    <mu1>0.2</mu1>
    <mu2>0.2</mu2>
    <material>Gazebo/Blue</material>
  </gazebo>

  <gazebo reference="left_lower_arm">
    <mu1>0.2</mu1>
    <mu2>0.2</mu2>
    <material>Gazebo/Blue</material>
  </gazebo>

  <gazebo reference="left_thigh">
    <mu1>0.3</mu1>
    <mu2>0.3</mu2>
    <material>Gazebo/Red</material>
  </gazebo>

  <gazebo reference="left_shank">
    <mu1>0.3</mu1>
    <mu2>0.3</mu2>
    <material>Gazebo/Red</material>
  </gazebo>

</robot>
EOF

# Create a basic world file
cat > ~/ros2_ws/src/my_humanoid_description/worlds/humanoid_world.sdf << 'EOF'
<?xml version="1.0"?>
<sdf version="1.7">
  <world name="humanoid_world">
    <physics type="ode">
      <gravity>0 0 -9.8</gravity>
      <max_step_size>0.001</max_step_size>
      <real_time_factor>1.0</real_time_factor>
      <real_time_update_rate>1000</real_time_update_rate>
    </physics>

    <gui fullscreen="0">
      <camera name="user_camera">
        <pose>-2 -2 1 0 0.4 1.5707</pose>
      </camera>
    </gui>

    <include>
      <uri>model://ground_plane</uri>
    </include>

    <include>
      <uri>model://sun</uri>
    </include>

    <!-- Add some obstacles for interest -->
    <model name="table">
      <pose>1 1 0 0 0 0</pose>
      <link name="table_base">
        <collision name="collision">
          <geometry>
            <box>
              <size>0.8 0.6 0.8</size>
            </box>
          </geometry>
        </collision>
        <visual name="visual">
          <geometry>
            <box>
              <size>0.8 0.6 0.8</size>
            </box>
          </geometry>
          <material>
            <ambient>0.6 0.4 0.2 1</ambient>
            <diffuse>0.6 0.4 0.2 1</diffuse>
          </material>
        </visual>
        <inertial>
          <mass>10.0</mass>
          <inertia>
            <ixx>1.0</ixx>
            <ixy>0</ixy>
            <ixz>0</ixz>
            <iyy>1.0</iyy>
            <iyz>0</iyz>
            <izz>1.0</izz>
          </inertia>
        </inertial>
      </link>
    </model>

  </world>
</sdf>
EOF

echo "Simple humanoid URDF and world file created!"
echo "To run the simulation:"
echo "1. Build your workspace: colcon build --packages-select my_humanoid_description"
echo "2. Source the workspace: source install/setup.bash"
echo "3. Launch the simulation: ros2 launch my_humanoid_description humanoid_sim.launch.py"
```

### Exercise 2: Implement Joint Control in Simulation

Implement a controller to move the humanoid joints:

```python
#!/usr/bin/env python3
# joint_controller_demo.py
import rclpy
from rclpy.node import Node
from std_msgs.msg import Float64MultiArray
from sensor_msgs.msg import JointState
import math
import time

class JointControllerDemo(Node):
    def __init__(self):
        super().__init__('joint_controller_demo')

        # Publisher for joint commands
        self.joint_cmd_pub = self.create_publisher(
            Float64MultiArray,
            '/joint_commands',
            10
        )

        # Subscriber for joint states
        self.joint_state_sub = self.create_subscription(
            JointState,
            '/joint_states',
            self.joint_state_callback,
            10
        )

        # Timer for sending commands
        self.timer = self.create_timer(0.02, self.control_loop)  # 50Hz

        # Define joint names for our simple humanoid
        # Note: This would match the actual joint names in your URDF
        self.joint_names = [
            'left_hip_pitch',
            'left_knee',
            'left_shoulder_pitch',
            'left_elbow',
            'neck_joint'
        ]

        # Initialize positions
        self.target_positions = [0.0] * len(self.joint_names)
        self.current_positions = [0.0] * len(self.joint_names)

        # Pattern parameters
        self.phase_offsets = [0, math.pi/2, math.pi, 3*math.pi/2, math.pi/4]
        self.amplitudes = [0.3, 0.4, 0.5, 0.3, 0.2]

        self.start_time = self.get_clock().now().nanoseconds / 1e9

        self.get_logger().info('Joint Controller Demo initialized')

    def joint_state_callback(self, msg):
        """Handle joint state messages"""
        for i, name in enumerate(self.joint_names):
            try:
                idx = msg.name.index(name)
                self.current_positions[i] = msg.position[idx]
            except ValueError:
                # Joint not found in message
                pass

    def control_loop(self):
        """Main control loop with pattern-based movement"""
        current_time = self.get_clock().now().nanoseconds / 1e9
        elapsed = current_time - self.start_time

        # Create coordinated movement patterns
        for i in range(len(self.joint_names)):
            # Sinusoidal pattern with different phase and amplitude
            self.target_positions[i] = self.amplitudes[i] * math.sin(
                0.5 * elapsed + self.phase_offsets[i]
            )

        # Publish joint commands
        cmd_msg = Float64MultiArray()
        cmd_msg.data = self.target_positions
        self.joint_cmd_pub.publish(cmd_msg)

        # Log some information periodically
        if int(elapsed) % 5 == 0:  # Every 5 seconds
            self.get_logger().info(
                f'Pattern cycle {int(elapsed//5)+1}. '
                f'Left hip: {self.target_positions[0]:.2f}, '
                f'Left knee: {self.target_positions[1]:.2f}'
            )

def main(args=None):
    rclpy.init(args=args)

    controller = JointControllerDemo()

    try:
        print("Joint Controller Demo running...")
        print("The humanoid will perform coordinated movements in simulation")
        print("Press Ctrl+C to stop")
        rclpy.spin(controller)
    except KeyboardInterrupt:
        controller.get_logger().info('Shutting down controller...')
    finally:
        controller.destroy_node()
        rclpy.shutdown()

if __name__ == '__main__':
    main()
```

## Summary

Gazebo provides a comprehensive physics simulation environment that's essential for humanoid robotics development. Through realistic physics modeling, you can test robot designs, validate control algorithms, and evaluate sensor configurations in a safe and repeatable environment.

Key takeaways from this chapter:
- Gazebo simulates complex physics including gravity, collisions, and joint constraints
- URDF integration allows seamless loading of robot models into simulation
- Sensor simulation provides realistic data for testing perception algorithms
- Plugin architecture enables custom control and simulation logic
- ROS 2 integration facilitates communication between simulation and controllers

This foundation in physics simulation prepares you for more advanced topics like sensor simulation and human-robot interaction in subsequent chapters.