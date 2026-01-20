---
sidebar_position: 9
title: Chapter 9 - Nav2 for Humanoid Navigation
description: "Learn to use Navigation2 for advanced humanoid robot navigation and path planning"
---

# Chapter 9: Nav2 for Humanoid Navigation

## Overview

Navigation2 (Nav2) is the state-of-the-art navigation framework for ROS 2, designed to provide reliable and efficient path planning and navigation for mobile robots. For humanoid robots, Nav2 offers specialized capabilities to handle the unique challenges of bipedal locomotion, including dynamic balance considerations, step planning, and terrain adaptability.

Humanoid navigation presents distinct challenges compared to wheeled robots, requiring consideration of footstep planning, center of mass stability, and complex kinematics. This chapter will guide you through configuring Nav2 for humanoid robots, implementing specialized planners for bipedal locomotion, and integrating perception systems for safe navigation in complex environments.

## Concepts

### Navigation2 Architecture

Nav2 implements a behavior tree-based architecture that provides flexible and robust navigation capabilities:

- **Navigator**: High-level navigation controller
- **Motion Controller**: Low-level trajectory execution
- **Behavior Tree**: Task orchestration and decision making
- **Planners**: Global and local path planning
- **Controllers**: Trajectory following and obstacle avoidance

### Humanoid-Specific Navigation Challenges

Humanoid robots face unique navigation challenges:

- **Balance Preservation**: Maintaining center of mass stability during movement
- **Footstep Planning**: Computing stable foot placements for bipedal locomotion
- **Dynamic Stability**: Managing balance during walking and turning
- **Terrain Adaptation**: Handling uneven surfaces and obstacles
- **Kinematic Constraints**: Limited joint ranges and complex inverse kinematics

### Navigation Stacks for Humanoids

Unlike traditional mobile robots, humanoid navigation requires specialized stacks:

- **Footstep Planner**: Plans safe and stable foot placements
- **Walking Controller**: Executes coordinated leg movements
- **Balance Controller**: Maintains stability during locomotion
- **Step Adjuster**: Dynamically adjusts footsteps for obstacle avoidance

### Perception Integration

Nav2 for humanoids integrates with perception systems to enable safe navigation:

- **3D Mapping**: Volumetric maps for understanding complex environments
- **Terrain Classification**: Identifying walkable vs non-walkable surfaces
- **Obstacle Detection**: Real-time detection of dynamic obstacles
- **Staircase Recognition**: Specialized algorithms for stair navigation

## Examples

### Nav2 Configuration for Humanoid Robots

```yaml
# config/humanoid_nav2_params.yaml
bt_navigator:
  ros__parameters:
    use_sim_time: False
    global_frame: map
    robot_base_frame: base_link
    odom_topic: /odom
    bt_loop_duration: 10
    default_server_timeout: 20
    enable_groot_monitoring: True
    groot_zmq_publisher_port: 1666
    groot_zmq_server_port: 1667
    # Specify the custom behavior tree for humanoid navigation
    default_nav_through_poses_bt_xml: "humanoid_nav_through_poses_w_replanning_and_recovery.xml"
    default_nav_to_pose_bt_xml: "humanoid_nav_to_pose_w_replanning_and_recovery.xml"

bt_navigator_rclcpp_node:
  ros__parameters:
    use_sim_time: False

controller_server:
  ros__parameters:
    use_sim_time: False
    controller_frequency: 20.0
    min_x_velocity_threshold: 0.001
    min_y_velocity_threshold: 0.5
    min_theta_velocity_threshold: 0.001
    # Humanoid-specific controllers
    progress_checker_plugin: "progress_checker"
    goal_checker_plugin: "goal_checker"
    controller_plugins: ["FollowPath"]

    # Humanoid FollowPath controller
    FollowPath:
      plugin: "nav2_mppi_controller::MPPIController"
      time_steps: 50
      model_dt: 0.05
      batch_size: 2000
      vx_std: 0.2
      vy_std: 0.05
      wz_std: 0.3
      vx_max: 0.5
      vx_min: -0.2
      vy_max: 0.1
      wz_max: 0.3
      xy_goal_tolerance: 0.25
      yaw_goal_tolerance: 0.2
      state_reset_seconds: 2.0
      ctrl_publish_rate: 20.0
      # Humanoid-specific parameters
      balance_preservation_weight: 10.0
      step_constraint_weight: 5.0

controller_server_rclcpp_node:
  ros__parameters:
    use_sim_time: False

local_costmap:
  local_costmap:
    ros__parameters:
      update_frequency: 5.0
      publish_frequency: 2.0
      global_frame: odom
      robot_base_frame: base_link
      use_sim_time: False
      rolling_window: true
      width: 6
      height: 6
      resolution: 0.05
      robot_radius: 0.3  # Humanoid robot radius
      plugins: ["voxel_layer", "inflation_layer"]
      inflation_layer:
        plugin: "nav2_costmap_2d::InflationLayer"
        cost_scaling_factor: 3.0
        inflation_radius: 0.55
      voxel_layer:
        plugin: "nav2_costmap_2d::VoxelLayer"
        enabled: True
        publish_voxel_map: True
        origin_z: 0.0
        z_resolution: 0.2
        z_voxels: 10
        max_obstacle_height: 2.0
        # Humanoid-specific obstacle filtering
        unknown_threshold: 15
        mark_threshold: 0
        observation_sources: scan
        scan:
          topic: /scan
          max_obstacle_height: 2.0
          clearing: True
          marking: True
          data_type: "LaserScan"
          raytrace_max_range: 3.0
          raytrace_min_range: 0.0
          obstacle_max_range: 2.5
          obstacle_min_range: 0.0

global_costmap:
  global_costmap:
    ros__parameters:
      update_frequency: 1.0
      publish_frequency: 0.5
      global_frame: map
      robot_base_frame: base_link
      use_sim_time: False
      robot_radius: 0.3
      resolution: 0.05
      track_unknown_space: true
      plugins: ["static_layer", "obstacle_layer", "inflation_layer"]
      obstacle_layer:
        plugin: "nav2_costmap_2d::ObstacleLayer"
        enabled: True
        observation_sources: scan
        scan:
          topic: /scan
          max_obstacle_height: 2.0
          clearing: True
          marking: True
          data_type: "LaserScan"
          raytrace_max_range: 3.0
          raytrace_min_range: 0.0
          obstacle_max_range: 2.5
          obstacle_min_range: 0.0
      static_layer:
        plugin: "nav2_costmap_2d::StaticLayer"
        map_subscribe_transient_local: True
      inflation_layer:
        plugin: "nav2_costmap_2d::InflationLayer"
        cost_scaling_factor: 3.0
        inflation_radius: 0.55

planner_server:
  ros__parameters:
    expected_planner_frequency: 20.0
    planner_plugins: ["GridBased"]
    GridBased:
      # Use a planner suitable for humanoid navigation
      plugin: "nav2_navfn_planner::NavfnPlanner"
      tolerance: 0.5
      use_astar: false
      allow_unknown: true
      # Humanoid-specific parameters
      step_size: 0.1  # Smaller steps for precise foot placement
      min_distance_from_robot: 0.2  # Maintain safe distance

waypoint_follower:
  ros__parameters:
    loop_rate: 20
    stop_on_failure: false
    waypoint_task_executor_plugin: "wait_at_waypoint"
    wait_at_waypoint:
      plugin: "nav2_waypoint_follower::WaitAtWaypoint"
      enabled: true
      waypoint_pause_duration: 200
```

### Humanoid Navigation Controller Implementation

```python
# humanoid_navigation_controller.py
import rclpy
from rclpy.node import Node
from geometry_msgs.msg import Twist, PoseStamped
from nav_msgs.msg import Odometry, Path
from sensor_msgs.msg import LaserScan
from tf2_ros import TransformListener, Buffer
from tf2_geometry_msgs import do_transform_pose
import numpy as np
from scipy.spatial.transform import Rotation as R
import math

class HumanoidNavigationController(Node):
    def __init__(self):
        super().__init__('humanoid_navigation_controller')

        # Publishers
        self.cmd_vel_pub = self.create_publisher(Twist, 'cmd_vel', 10)
        self.footstep_plan_pub = self.create_publisher(Path, 'footstep_plan', 10)

        # Subscribers
        self.odom_sub = self.create_subscription(
            Odometry, 'odom', self.odom_callback, 10
        )
        self.scan_sub = self.create_subscription(
            LaserScan, 'scan', self.scan_callback, 10
        )

        # TF listener for transformations
        self.tf_buffer = Buffer()
        self.tf_listener = TransformListener(self.tf_buffer, self)

        # Navigation state
        self.current_pose = None
        self.current_twist = None
        self.laser_data = None
        self.navigation_active = False
        self.balance_margin = 0.1  # Balance safety margin in meters

        # Footstep planning parameters
        self.step_length = 0.3  # Distance between consecutive steps
        self.step_width = 0.16  # Distance between feet (hip width)
        self.turn_step_angle = 0.2  # Max angle per step for turning

        # Control parameters
        self.linear_vel_limit = 0.3  # Max linear velocity (m/s)
        self.angular_vel_limit = 0.2  # Max angular velocity (rad/s)
        self.control_frequency = 20.0  # Hz

        # Timer for control loop
        self.control_timer = self.create_timer(
            1.0 / self.control_frequency,
            self.control_loop
        )

        self.get_logger().info('Humanoid Navigation Controller initialized')

    def odom_callback(self, msg):
        """Handle odometry messages"""
        self.current_pose = msg.pose.pose
        self.current_twist = msg.twist.twist

    def scan_callback(self, msg):
        """Handle laser scan messages"""
        self.laser_data = msg

    def calculate_balance_margin(self, target_vel):
        """Calculate required balance margin based on target velocity"""
        # Higher velocities require larger safety margins
        speed = math.sqrt(target_vel.linear.x**2 + target_vel.linear.y**2)
        angular_speed = abs(target_vel.angular.z)

        # Combine linear and angular effects on balance
        balance_requirement = 0.05 + (speed * 0.1) + (angular_speed * 0.05)
        return min(balance_requirement, 0.3)  # Cap at 0.3m

    def check_footstep_feasibility(self, step_pose):
        """Check if a footstep is feasible given current state"""
        if self.laser_data is None:
            return True  # Assume feasible if no sensor data

        # Transform step pose to laser frame for collision checking
        try:
            transform = self.tf_buffer.lookup_transform(
                self.laser_data.header.frame_id,
                step_pose.header.frame_id,
                rclpy.time.Time()
            )
            transformed_pose = do_transform_pose(step_pose.pose, transform)
        except:
            return True  # Skip check if transform unavailable

        # Check for obstacles in step location
        step_x = transformed_pose.position.x
        step_y = transformed_pose.position.y

        # Calculate distance to step location
        step_dist = math.sqrt(step_x**2 + step_y**2)

        # Check if step location is within laser range and obstacle-free
        if step_dist < self.laser_data.range_min or step_dist > self.laser_data.range_max:
            return False

        # Check for obstacles around step location
        step_angle = math.atan2(step_y, step_x)
        angle_increment = self.laser_data.angle_increment
        angle_index = int((step_angle - self.laser_data.angle_min) / angle_increment)

        if 0 <= angle_index < len(self.laser_data.ranges):
            if self.laser_data.ranges[angle_index] < 0.2:  # Obstacle too close
                return False

        return True

    def plan_footsteps(self, target_pose):
        """Plan safe footsteps to reach target pose"""
        if self.current_pose is None:
            return []

        # Calculate path from current to target
        dx = target_pose.position.x - self.current_pose.position.x
        dy = target_pose.position.y - self.current_pose.position.y
        target_yaw = self.quaternion_to_yaw(target_pose.orientation)

        # Calculate number of steps needed
        distance = math.sqrt(dx**2 + dy**2)
        num_steps = max(1, int(distance / self.step_length))

        footsteps = []

        for i in range(num_steps + 1):
            # Interpolate position
            frac = i / num_steps if num_steps > 0 else 0
            step_x = self.current_pose.position.x + dx * frac
            step_y = self.current_pose.position.y + dy * frac

            # Alternate between left and right foot positions
            if i % 2 == 0:
                # Left foot (slightly to the left)
                step_y += self.step_width / 2
            else:
                # Right foot (slightly to the right)
                step_y -= self.step_width / 2

            # Create step pose
            step_pose = PoseStamped()
            step_pose.header.frame_id = 'map'
            step_pose.pose.position.x = step_x
            step_pose.pose.position.y = step_y
            step_pose.pose.position.z = 0.0  # Ground level

            # Set orientation (interpolate for turns)
            if num_steps > 0:
                step_yaw = self.quaternion_to_yaw(self.current_pose.orientation) + \
                          (target_yaw - self.quaternion_to_yaw(self.current_pose.orientation)) * frac
            else:
                step_yaw = target_yaw

            step_pose.pose.orientation = self.yaw_to_quaternion(step_yaw)

            # Check feasibility
            if self.check_footstep_feasibility(step_pose):
                footsteps.append(step_pose)
            else:
                # If step is not feasible, try alternative placement
                # For simplicity, we'll skip this step and recalculate
                continue

        return footsteps

    def quaternion_to_yaw(self, quat):
        """Convert quaternion to yaw angle"""
        siny_cosp = 2 * (quat.w * quat.z + quat.x * quat.y)
        cosy_cosp = 1 - 2 * (quat.y * quat.y + quat.z * quat.z)
        return math.atan2(siny_cosp, cosy_cosp)

    def yaw_to_quaternion(self, yaw):
        """Convert yaw angle to quaternion"""
        cy = math.cos(yaw * 0.5)
        sy = math.sin(yaw * 0.5)
        return type('Quaternion', (), {
            'x': 0.0, 'y': 0.0, 'z': sy, 'w': cy
        })()

    def compute_velocity_command(self, target_pose):
        """Compute velocity command to reach target pose"""
        if self.current_pose is None:
            return Twist()

        # Calculate error
        dx = target_pose.position.x - self.current_pose.position.x
        dy = target_pose.position.y - self.current_pose.position.y
        target_yaw = self.quaternion_to_yaw(target_pose.orientation)
        current_yaw = self.quaternion_to_yaw(self.current_pose.orientation)

        # Calculate distance and angle to target
        distance = math.sqrt(dx**2 + dy**2)
        angle_to_target = math.atan2(dy, dx)

        # PID-like control for linear velocity
        linear_gain = 0.5
        linear_vel = min(linear_gain * distance, self.linear_vel_limit)

        # PID-like control for angular velocity
        angle_error = angle_to_target - current_yaw
        # Normalize angle error
        while angle_error > math.pi:
            angle_error -= 2 * math.pi
        while angle_error < -math.pi:
            angle_error += 2 * math.pi

        angular_gain = 1.0
        angular_vel = angular_gain * angle_error
        angular_vel = max(-self.angular_vel_limit, min(self.angular_vel_limit, angular_vel))

        # Apply balance constraints
        required_balance_margin = self.calculate_balance_margin(
            Twist(linear=type('Vector3', (), {'x': linear_vel, 'y': 0, 'z': 0})(),
                  angular=type('Vector3', (), {'x': 0, 'y': 0, 'z': angular_vel})())
        )

        # Reduce speed if balance margin is insufficient
        if required_balance_margin > self.balance_margin:
            reduction_factor = self.balance_margin / required_balance_margin
            linear_vel *= reduction_factor
            angular_vel *= reduction_factor

        cmd_vel = Twist()
        cmd_vel.linear.x = linear_vel
        cmd_vel.angular.z = angular_vel

        return cmd_vel

    def control_loop(self):
        """Main control loop"""
        if not self.navigation_active or self.current_pose is None:
            return

        # For this example, we'll use a hardcoded target
        # In practice, this would come from Nav2's path planner
        target_pose = self.current_pose  # Placeholder
        target_pose.position.x += 1.0  # Move forward 1 meter

        # Plan footsteps
        footsteps = self.plan_footsteps(target_pose)
        if footsteps:
            self.footstep_plan_pub.publish(Path(poses=footsteps))

        # Compute and publish velocity command
        cmd_vel = self.compute_velocity_command(target_pose)
        self.cmd_vel_pub.publish(cmd_vel)

        # Log navigation status
        self.get_logger().debug(
            f'Navigation: Linear vel={cmd_vel.linear.x:.2f}, '
            f'Angular vel={cmd_vel.angular.z:.2f}'
        )

def main(args=None):
    rclpy.init(args=args)

    controller = HumanoidNavigationController()

    try:
        rclpy.spin(controller)
    except KeyboardInterrupt:
        pass
    finally:
        controller.destroy_node()
        rclpy.shutdown()

if __name__ == '__main__':
    main()
```

### Nav2 Behavior Tree for Humanoid Navigation

```xml
<!-- humanoid_nav_to_pose_w_replanning_and_recovery.xml -->
<root main_tree_to_execute="MainTree">
  <BehaviorTree ID="MainTree">
    <Sequence name="NavigateToPose">
      <GoalUpdated/>
      <ComputePathToPose goal="{goal}" path="{path}" planner_id="GridBased"/>
      <Fallback name="FollowPathOrStop">
        <FollowPath path="{path}" controller_id="FollowPath" goal_checker_id="goal_checker"/>
        <ForceFailure/>
      </Fallback>
      <RecoveryNode number_of_retries="2" name="SpinOrBackup">
        <PipelineSequence name="SpinRecovery">
          <Spin spin_dist="1.57"/>
        </PipelineSequence>
        <PipelineSequence name="BackupRecovery">
          <BackUp backup_dist="0.15" backup_speed="0.05"/>
        </PipelineSequence>
      </RecoveryNode>
    </Sequence>
  </BehaviorTree>
</root>
```

### Launch File for Humanoid Navigation

```xml
<!-- launch/humanoid_nav2.launch.xml -->
<launch>
  <!-- Arguments -->
  <arg name="namespace" default=""/>
  <arg name="use_sim_time" default="false"/>
  <arg name="autostart" default="true"/>
  <arg name="params_file" default="$(find-pkg-share my_humanoid_bringup)/config/nav2_params.yaml"/>
  <arg name="default_bt_xml_filename" default="humanoid_nav_to_pose_w_replanning_and_recovery.xml"/>
  <arg name="map_subscribe_transient_local" default="true"/>

  <!-- Navigation lifecycle manager -->
  <node pkg="nav2_lifecycle_manager" exec="lifecycle_manager" name="lifecycle_manager">
    <param name="use_sim_time" value="$(var use_sim_time)"/>
    <param name="autostart" value="$(var autostart)"/>
    <param name="node_names" value="[map_server, amcl, bt_navigator, controller_server, planner_server, recoveries_server, odom_smoother]"/>
  </node>

  <!-- Map server -->
  <node pkg="nav2_map_server" exec="map_server" name="map_server">
    <param name="use_sim_time" value="$(var use_sim_time)"/>
    <param name="yaml_filename" value="turtlebot3_world.yaml"/>
    <param name="topic_name" value="map"/>
    <param name="frame_id" value="map"/>
    <param name="output" value="screen"/>
  </node>

  <!-- AMCL -->
  <node pkg="nav2_amcl" exec="amcl" name="amcl">
    <param name="use_sim_time" value="$(var use_sim_time)"/>
    <param name="set_initial_pose" value="true"/>
    <param name="initial_pose.x" value="0.0"/>
    <param name="initial_pose.y" value="0.0"/>
    <param name="initial_pose.z" value="0.0"/>
    <param name="initial_pose.yaw" value="0.0"/>
    <param name="output" value="screen"/>
  </node>

  <!-- Localization -->
  <node pkg="nav2_localization" exec="localization_node" name="localization">
    <param name="use_sim_time" value="$(var use_sim_time)"/>
    <param name="output" value="screen"/>
  </node>

  <!-- Behavior Tree Navigator -->
  <node pkg="nav2_bt_navigator" exec="bt_navigator" name="bt_navigator" output="screen">
    <param name="use_sim_time" value="$(var use_sim_time)"/>
    <param name="bt_loop_duration" value="10"/>
    <param name="default_nav_to_pose_bt_xml" value="$(var default_bt_xml_filename)"/>
    <param name="plugin_lib_names" value="[
      nav2_compute_path_to_pose_action_bt_node,
      nav2_follow_path_action_bt_node,
      nav2_back_up_action_bt_node,
      nav2_spin_action_bt_node,
      nav2_wait_action_bt_node,
      nav2_clear_costmap_service_bt_node,
      nav2_is_stuck_condition_bt_node,
      nav2_goal_reached_condition_bt_node,
      nav2_goal_updated_condition_bt_node,
      nav2_initial_pose_received_condition_bt_node,
      nav2_reinitialize_global_localization_service_bt_node,
      nav2_rate_controller_bt_node,
      nav2_distance_controller_bt_node,
      nav2_speed_controller_bt_node,
      nav2_truncate_path_action_bt_node,
      nav2_goal_updater_node_bt_node,
      nav2_recovery_node_bt_node,
      nav2_pipeline_sequence_bt_node,
      nav2_round_robin_node_bt_node,
      nav2_transform_available_condition_bt_node,
      nav2_time_expired_condition_bt_node,
      nav2_path_expiring_timer_condition,
      nav2_distance_traveled_condition_bt_node]"/>
  </node>

  <!-- Controller Server -->
  <node pkg="nav2_controller_server" exec="controller_server" name="controller_server" output="screen">
    <param name="use_sim_time" value="$(var use_sim_time)"/>
    <param name="controller_frequency" value="20.0"/>
    <param name="min_x_velocity_threshold" value="0.001"/>
    <param name="min_y_velocity_threshold" value="0.5"/>
    <param name="min_theta_velocity_threshold" value="0.001"/>
    <param name="progress_checker_plugin" value="progress_checker"/>
    <param name="goal_checker_plugin" value="goal_checker"/>
    <param name="controller_plugins" value="['FollowPath']"/>
    <param name="FollowPath.type" value="nav2_mppi_controller::MPPIController"/>
  </node>

  <!-- Planner Server -->
  <node pkg="nav2_planner_server" exec="planner_server" name="planner_server" output="screen">
    <param name="use_sim_time" value="$(var use_sim_time)"/>
    <param name="planner_plugins" value="['GridBased']"/>
    <param name="GridBased.type" value="nav2_navfn_planner::NavfnPlanner"/>
  </node>

  <!-- Recovery Server -->
  <node pkg="nav2_recoveries_server" exec="recoveries_server" name="recoveries_server" output="screen">
    <param name="use_sim_time" value="$(var use_sim_time)"/>
  </node>

  <!-- Waypoint Follower -->
  <node pkg="nav2_waypoint_follower" exec="waypoint_follower" name="waypoint_follower" output="screen">
    <param name="use_sim_time" value="$(var use_sim_time)"/>
  </node>

  <!-- Humanoid Navigation Controller -->
  <node pkg="my_humanoid_navigation" exec="humanoid_navigation_controller" name="humanoid_nav_controller" output="screen">
    <param name="use_sim_time" value="$(var use_sim_time)"/>
  </node>

</launch>
```

## Hands-on

### Exercise 1: Configure and Test Humanoid Navigation

Set up and test Nav2 for a humanoid robot:

```python
#!/usr/bin/env python3
# Exercise: Configure and test humanoid navigation with Nav2
import subprocess
import time
import rclpy
from rclpy.node import Node
from geometry_msgs.msg import PoseStamped, Twist
from nav2_msgs.action import NavigateToPose
from rclpy.action import ActionClient
import math

class HumanoidNavTester(Node):
    def __init__(self):
        super().__init__('humanoid_nav_tester')

        # Action client for navigation
        self.nav_client = ActionClient(self, NavigateToPose, 'navigate_to_pose')

        # Publisher for manual commands
        self.cmd_vel_pub = self.create_publisher(Twist, 'cmd_vel', 10)

        # Timer for periodic status updates
        self.timer = self.create_timer(1.0, self.status_callback)

        self.navigation_active = False
        self.test_stage = 0
        self.test_goals = [
            {'x': 1.0, 'y': 0.0, 'theta': 0.0},  # Forward
            {'x': 1.0, 'y': 1.0, 'theta': math.pi/2},  # Diagonal
            {'x': 0.0, 'y': 1.0, 'theta': math.pi},  # Turn around
        ]

        self.get_logger().info('Humanoid Navigation Tester initialized')

    def wait_for_nav_server(self):
        """Wait for navigation server to be available"""
        self.get_logger().info('Waiting for navigation server...')
        while not self.nav_client.wait_for_server(timeout_sec=1.0):
            self.get_logger().info('Navigation server not available, waiting...')
        self.get_logger().info('Navigation server available')

    def send_navigation_goal(self, x, y, theta):
        """Send navigation goal to Nav2"""
        goal_msg = NavigateToPose.Goal()

        # Set goal pose
        goal_msg.pose.header.frame_id = 'map'
        goal_msg.pose.header.stamp = self.get_clock().now().to_msg()
        goal_msg.pose.pose.position.x = float(x)
        goal_msg.pose.pose.position.y = float(y)
        goal_msg.pose.pose.position.z = 0.0

        # Convert theta to quaternion
        cos_half_theta = math.cos(theta / 2.0)
        sin_half_theta = math.sin(theta / 2.0)
        goal_msg.pose.pose.orientation.x = 0.0
        goal_msg.pose.pose.orientation.y = 0.0
        goal_msg.pose.pose.orientation.z = sin_half_theta
        goal_msg.pose.pose.orientation.w = cos_half_theta

        self.get_logger().info(f'Sending navigation goal: ({x}, {y}, {theta})')

        # Send goal
        self._send_goal_future = self.nav_client.send_goal_async(
            goal_msg,
            feedback_callback=self.feedback_callback
        )

        self._send_goal_future.add_done_callback(self.goal_response_callback)

    def goal_response_callback(self, future):
        """Handle goal response"""
        goal_handle = future.result()
        if not goal_handle.accepted:
            self.get_logger().info('Goal rejected')
            return

        self.get_logger().info('Goal accepted')
        self.navigation_active = True

        # Get result
        self._get_result_future = goal_handle.get_result_async()
        self._get_result_future.add_done_callback(self.get_result_callback)

    def feedback_callback(self, feedback_msg):
        """Handle navigation feedback"""
        feedback = feedback_msg.feedback
        self.get_logger().debug(f'Navigation feedback: distance_remaining = {feedback.distance_remaining:.2f}')

    def get_result_callback(self, future):
        """Handle navigation result"""
        result = future.result().result
        self.get_logger().info(f'Navigation result: {result}')
        self.navigation_active = False

    def status_callback(self):
        """Periodic status updates"""
        if self.navigation_active:
            self.get_logger().info('Navigation in progress...')
        else:
            self.get_logger().info('Navigation idle')

    def run_navigation_test(self):
        """Run the navigation test sequence"""
        self.get_logger().info('Starting navigation test sequence...')

        # Wait for server
        self.wait_for_nav_server()

        # Test each goal in sequence
        for i, goal in enumerate(self.test_goals):
            self.get_logger().info(f'Testing goal {i+1}/{len(self.test_goals)}: {goal}')

            # Send navigation goal
            self.send_navigation_goal(goal['x'], goal['y'], goal['theta'])

            # Wait for completion or timeout
            timeout = time.time() + 30  # 30 second timeout per goal
            while self.navigation_active and time.time() < timeout:
                time.sleep(0.1)

            if self.navigation_active:
                self.get_logger().warn(f'Goal {i+1} timed out')
                # Cancel goal
                # In a real implementation, you would cancel the goal here

            # Wait a bit before next goal
            time.sleep(2)

        self.get_logger().info('Navigation test sequence completed')

def launch_humanoid_nav_system():
    """
    Launch the complete humanoid navigation system
    """
    print("Setting up Humanoid Navigation with Nav2...")

    # Simulate system launch commands
    launch_commands = [
        # Launch navigation stack
        "ros2 launch nav2_bringup tb3_simulation_launch.py",
        # Launch humanoid-specific controller
        "ros2 run my_humanoid_navigation humanoid_navigation_controller",
        # Launch RViz for visualization
        "ros2 run rviz2 rviz2 -d /opt/nav2/share/nav2_rviz_launch/launch/nav2_namespaced_view.rviz"
    ]

    print("System launch sequence:")
    for i, cmd in enumerate(launch_commands, 1):
        print(f"{i}. {cmd}")

    print("\nIn a real system, these commands would be executed.")
    print("For this exercise, we'll simulate the startup process...\n")

    # Simulate startup
    for i in range(5):
        print(f"Initializing navigation system... {i*20}%")
        time.sleep(0.5)

    print("Humanoid Navigation system ready!")
    print("Components active:")
    print("- Global planner (A*)")
    print("- Local planner (Teb/Trajectory)")
    print("- Footstep planner")
    print("- Balance controller")
    print("- Obstacle avoidance")

def test_nav2_configuration():
    """
    Test Nav2 configuration for humanoid robot
    """
    print("\nTesting Nav2 configuration for humanoid robot...")

    # Simulate configuration validation
    config = {
        'global_planner': 'NavfnPlanner',
        'local_planner': 'MPPIController',
        'costmap_resolution': '0.05m',
        'robot_radius': '0.3m',
        'max_linear_vel': '0.3 m/s',
        'max_angular_vel': '0.2 rad/s',
        'footstep_spacing': '0.3m',
        'balance_margin': '0.1m'
    }

    print("Configuration validated:")
    for key, value in config.items():
        print(f"  {key}: {value}")

    # Simulate system health checks
    print("\nPerforming system health checks...")
    checks = [
        "✓ Costmap initialization",
        "✓ TF tree connectivity",
        "✓ Sensor data availability",
        "✓ Controller connection",
        "✓ Footstep planner ready"
    ]

    for check in checks:
        print(check)
        time.sleep(0.2)

    print("\nAll systems nominal for humanoid navigation!")

def run_navigation_exercise():
    """
    Complete navigation exercise
    """
    print("="*60)
    print("EXERCISE 1: Humanoid Navigation with Nav2")
    print("="*60)

    # Launch the system
    launch_humanoid_nav_system()

    # Test configuration
    test_nav2_configuration()

    # Initialize ROS
    rclpy.init()

    try:
        # Create tester node
        tester = HumanoidNavTester()

        # Run navigation test
        tester.run_navigation_test()

        # Cleanup
        tester.destroy_node()

    except KeyboardInterrupt:
        print("\nNavigation exercise interrupted by user")
    finally:
        rclpy.shutdown()

    print(f"\nExercise 1 completed successfully!")
    print("You have configured and tested Nav2 for humanoid navigation.")

if __name__ == '__main__':
    run_navigation_exercise()
```

### Exercise 2: Advanced Path Planning for Humanoid Robots

Implement advanced path planning considering humanoid-specific constraints:

```python
#!/usr/bin/env python3
# Exercise: Advanced path planning for humanoid robots
import numpy as np
import matplotlib.pyplot as plt
from scipy.spatial import KDTree
import math
import heapq
from dataclasses import dataclass
from typing import List, Tuple, Optional

@dataclass
class HumanoidState:
    """Represents a humanoid robot state with position and balance constraints"""
    x: float
    y: float
    theta: float  # Orientation
    left_foot_x: float
    left_foot_y: float
    right_foot_x: float
    right_foot_y: float
    com_x: float  # Center of mass
    com_y: float
    step_count: int = 0

class HumanoidPathPlanner:
    def __init__(self, map_resolution=0.05, robot_radius=0.3, step_length=0.3, step_width=0.16):
        self.map_resolution = map_resolution
        self.robot_radius = robot_radius
        self.step_length = step_length
        self.step_width = step_width

        # Define walkable areas (simplified for this example)
        self.obstacles = []
        self.walkable_area = []

        # Heuristic weights
        self.step_cost_weight = 1.0
        self.balance_cost_weight = 2.0
        self.smoothness_cost_weight = 1.5

    def add_obstacle(self, x_min, y_min, x_max, y_max):
        """Add rectangular obstacle to the map"""
        self.obstacles.append((x_min, y_min, x_max, y_max))

    def is_collision_free(self, x, y):
        """Check if position is collision-free"""
        # Check against obstacles
        for obs in self.obstacles:
            x_min, y_min, x_max, y_max = obs
            if x_min <= x <= x_max and y_min <= y <= y_max:
                return False

        # Check map bounds (simplified)
        if abs(x) > 10 or abs(y) > 10:
            return False

        return True

    def is_balance_safe(self, state: HumanoidState):
        """Check if the humanoid state maintains balance"""
        # Calculate support polygon (convex hull of feet)
        left_foot = np.array([state.left_foot_x, state.left_foot_y])
        right_foot = np.array([state.right_foot_x, state.right_foot_y])

        # Center of mass should be within support polygon
        com = np.array([state.com_x, state.com_y])

        # Simple check: distance from COM to each foot should be reasonable
        dist_to_left = np.linalg.norm(com - left_foot)
        dist_to_right = np.linalg.norm(com - right_foot)

        # Maximum acceptable distance to either foot
        max_support_dist = self.step_width * 1.5

        return dist_to_left <= max_support_dist and dist_to_right <= max_support_dist

    def calculate_transition_cost(self, state1: HumanoidState, state2: HumanoidState):
        """Calculate cost of transitioning between states"""
        # Base cost: Euclidean distance
        pos_cost = math.sqrt(
            (state2.x - state1.x)**2 +
            (state2.y - state1.y)**2
        )

        # Step cost: penalize large steps
        step_cost = self.step_cost_weight * abs(state2.step_count - state1.step_count)

        # Balance cost: penalize unstable configurations
        balance_cost = 0 if self.is_balance_safe(state2) else 1000  # Large penalty for instability

        # Smoothness cost: penalize sharp turns
        theta_diff = abs(state2.theta - state1.theta)
        while theta_diff > math.pi:
            theta_diff -= 2 * math.pi
        smoothness_cost = self.smoothness_cost_weight * theta_diff

        total_cost = pos_cost + step_cost + balance_cost + smoothness_cost
        return total_cost

    def get_neighbors(self, state: HumanoidState) -> List[HumanoidState]:
        """Get possible neighboring states"""
        neighbors = []

        # Generate possible next steps in different directions
        step_angles = [0, math.pi/4, math.pi/2, 3*math.pi/4, math.pi, -3*math.pi/4, -math.pi/2, -math.pi/4]

        for angle_offset in step_angles:
            # Calculate next position
            next_theta = state.theta + angle_offset
            next_x = state.x + self.step_length * math.cos(next_theta)
            next_y = state.y + self.step_length * math.sin(next_theta)

            # Determine foot positions for balance
            # Alternate foot placement for stability
            if state.step_count % 2 == 0:
                # Move right foot
                right_foot_x = next_x - self.step_width/2 * math.sin(next_theta)
                right_foot_y = next_y + self.step_width/2 * math.cos(next_theta)
                left_foot_x = state.left_foot_x
                left_foot_y = state.left_foot_y
            else:
                # Move left foot
                left_foot_x = next_x - self.step_width/2 * math.sin(next_theta)
                left_foot_y = next_y + self.step_width/2 * math.cos(next_theta)
                right_foot_x = state.right_foot_x
                right_foot_y = state.right_foot_y

            # Calculate approximate COM position (between feet)
            com_x = (left_foot_x + right_foot_x) / 2
            com_y = (left_foot_y + right_foot_y) / 2

            # Create new state
            next_state = HumanoidState(
                x=next_x, y=next_y, theta=next_theta,
                left_foot_x=left_foot_x, left_foot_y=left_foot_y,
                right_foot_x=right_foot_x, right_foot_y=right_foot_y,
                com_x=com_x, com_y=com_y,
                step_count=state.step_count + 1
            )

            # Check if state is valid
            if (self.is_collision_free(next_x, next_y) and
                self.is_collision_free(left_foot_x, left_foot_y) and
                self.is_collision_free(right_foot_x, right_foot_y) and
                self.is_balance_safe(next_state)):

                neighbors.append(next_state)

        return neighbors

    def plan_path(self, start_state: HumanoidState, goal_state: HumanoidState) -> Optional[List[HumanoidState]]:
        """Plan path using A* algorithm adapted for humanoid constraints"""
        # Priority queue: (cost, state)
        open_set = [(0, start_state)]
        closed_set = set()

        # Costs
        g_costs = {start_state: 0}
        f_costs = {start_state: self.heuristic(start_state, goal_state)}

        # Parents for path reconstruction
        parents = {start_state: None}

        while open_set:
            current_cost, current_state = heapq.heappop(open_set)

            # Check if we reached the goal (approximately)
            dist_to_goal = math.sqrt(
                (current_state.x - goal_state.x)**2 +
                (current_state.y - goal_state.y)**2
            )

            if dist_to_goal < self.step_length * 2:  # Close enough to goal
                return self.reconstruct_path(parents, current_state)

            if current_state in closed_set:
                continue

            closed_set.add(current_state)

            # Explore neighbors
            for neighbor in self.get_neighbors(current_state):
                if neighbor in closed_set:
                    continue

                tentative_g = g_costs[current_state] + \
                             self.calculate_transition_cost(current_state, neighbor)

                if neighbor not in g_costs or tentative_g < g_costs[neighbor]:
                    # This path to neighbor is better
                    parents[neighbor] = current_state
                    g_costs[neighbor] = tentative_g
                    f_costs[neighbor] = tentative_g + self.heuristic(neighbor, goal_state)

                    heapq.heappush(open_set, (f_costs[neighbor], neighbor))

        return None  # No path found

    def heuristic(self, state1: HumanoidState, state2: HumanoidState) -> float:
        """Heuristic function for A* (Euclidean distance)"""
        return math.sqrt(
            (state1.x - state2.x)**2 +
            (state1.y - state2.y)**2
        )

    def reconstruct_path(self, parents, current_state) -> List[HumanoidState]:
        """Reconstruct path from parent pointers"""
        path = []
        state = current_state
        while state is not None:
            path.append(state)
            state = parents[state]
        return path[::-1]  # Reverse to get start->goal order

    def visualize_path(self, path: List[HumanoidState], start: HumanoidState, goal: HumanoidState):
        """Visualize the planned path"""
        if not path:
            print("No path to visualize")
            return

        fig, ax = plt.subplots(figsize=(10, 8))

        # Plot obstacles
        for obs in self.obstacles:
            x_min, y_min, x_max, y_max = obs
            rect = plt.Rectangle((x_min, y_min), x_max-x_min, y_max-y_min,
                               linewidth=1, edgecolor='red', facecolor='lightcoral')
            ax.add_patch(rect)

        # Extract path coordinates
        x_coords = [state.x for state in path]
        y_coords = [state.y for state in path]

        # Plot path
        ax.plot(x_coords, y_coords, 'b-', linewidth=2, label='Planned Path')
        ax.scatter(x_coords[0], y_coords[0], color='green', s=100, label='Start', zorder=5)
        ax.scatter(x_coords[-1], y_coords[-1], color='red', s=100, label='Goal', zorder=5)

        # Plot footsteps along the path (every 5th step for clarity)
        step_interval = max(1, len(path) // 10)  # Show ~10 footsteps
        for i in range(0, len(path), step_interval):
            state = path[i]
            # Plot left foot
            ax.plot(state.left_foot_x, state.left_foot_y, 'go', markersize=6)
            # Plot right foot
            ax.plot(state.right_foot_x, state.right_foot_y, 'ro', markersize=6)
            # Draw line between feet
            ax.plot([state.left_foot_x, state.right_foot_x],
                   [state.left_foot_y, state.right_foot_y], 'k--', alpha=0.3)

        ax.set_xlim(-5, 5)
        ax.set_ylim(-5, 5)
        ax.set_xlabel('X (m)')
        ax.set_ylabel('Y (m)')
        ax.set_title('Humanoid Path Planning with Balance Constraints')
        ax.legend()
        ax.grid(True, alpha=0.3)

        plt.tight_layout()
        plt.show()

def run_advanced_planning_exercise():
    """
    Run the advanced path planning exercise
    """
    print("EXERCISE 2: Advanced Path Planning for Humanoid Robots")
    print("="*60)

    # Create planner
    planner = HumanoidPathPlanner()

    # Add some obstacles to the environment
    planner.add_obstacle(-1.0, -1.0, 1.0, 1.0)  # Central obstacle
    planner.add_obstacle(2.0, 1.5, 3.0, 2.5)    # Another obstacle

    # Define start and goal states
    start_state = HumanoidState(
        x=-3.0, y=0.0, theta=0,
        left_foot_x=-3.0, left_foot_y=0.08,  # Initial foot positions
        right_foot_x=-3.0, right_foot_y=-0.08,
        com_x=-3.0, com_y=0.0  # Initial COM
    )

    goal_state = HumanoidState(
        x=3.0, y=0.0, theta=0,
        left_foot_x=0.0, left_foot_y=0.0,  # Will be adjusted by planner
        right_foot_x=0.0, right_foot_y=0.0,
        com_x=0.0, com_y=0.0
    )

    print(f"Start position: ({start_state.x}, {start_state.y})")
    print(f"Goal position: ({goal_state.x}, {goal_state.y})")
    print("Planning path with balance constraints...")

    # Plan path
    start_time = time.time()
    path = planner.plan_path(start_state, goal_state)
    planning_time = time.time() - start_time

    if path:
        print(f"Path found with {len(path)} waypoints!")
        print(f"Planning completed in {planning_time:.3f} seconds")

        # Show path statistics
        total_distance = 0
        for i in range(1, len(path)):
            dx = path[i].x - path[i-1].x
            dy = path[i].y - path[i-1].y
            total_distance += math.sqrt(dx*dx + dy*dy)

        print(f"Total path distance: {total_distance:.2f} meters")
        print(f"Estimated step count: {len(path)} steps")

        # Visualize the path (would work if matplotlib is available)
        try:
            planner.visualize_path(path, start_state, goal_state)
        except ImportError:
            print("Visualization skipped (matplotlib not available)")

    else:
        print("No valid path found! The environment may be too constrained.")
        print("Try adjusting obstacle positions or robot parameters.")

    print(f"\nExercise 2 completed!")
    print("You have implemented advanced path planning for humanoid robots considering balance constraints.")

if __name__ == '__main__':
    run_advanced_planning_exercise()
```

## Summary

Navigation2 provides a comprehensive and flexible navigation framework that can be adapted for humanoid robots with specialized requirements. The system handles the complexities of bipedal locomotion while maintaining safety and efficiency in navigation tasks.

Key takeaways from this chapter:
- Nav2 offers configurable navigation stacks suitable for humanoid robots
- Humanoid navigation requires specialized planners considering balance and footstep constraints
- Proper integration of perception systems enables safe navigation in complex environments
- Advanced path planning must account for both geometric and balance constraints
- Behavior trees provide flexible task orchestration for complex navigation scenarios

These capabilities are essential for creating autonomous humanoid robots capable of navigating real-world environments safely and efficiently, forming a crucial component of the AI-robot brain for humanoid systems.