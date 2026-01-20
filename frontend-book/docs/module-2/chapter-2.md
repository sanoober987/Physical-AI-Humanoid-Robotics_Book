---
sidebar_position: 4
title: Chapter 4 - Simulating Sensors
description: "Learn to simulate various sensors in Gazebo including LiDAR, cameras, and IMU for humanoid robots"
---

# Chapter 4: Simulating Sensors

## Overview

Sensor simulation is a critical component of realistic robotics simulation, enabling the development and testing of perception algorithms without requiring physical hardware. In this chapter, we explore how to simulate various sensors in Gazebo that are commonly used in humanoid robotics, including LiDAR, depth cameras, and IMU sensors.

Accurate sensor simulation is essential for transferring algorithms developed in simulation to real robots. The simulated sensors must produce data that closely matches the characteristics and noise patterns of their real-world counterparts. This allows perception algorithms to be developed and tested in simulation before deployment on physical robots.

We'll cover how to configure sensor plugins in Gazebo, integrate them with ROS 2, and validate that the simulated data matches real sensor behavior. The chapter includes practical examples of implementing sensor simulation and reading sensor data in Python.

## Concepts

### Types of Simulated Sensors

Gazebo supports simulation of various sensor types that are commonly used in humanoid robotics:

- **LiDAR Sensors**: Simulate 2D or 3D laser scanners for mapping and navigation
- **Depth Cameras**: Simulate RGB-D cameras for 3D perception and object recognition
- **IMU Sensors**: Simulate inertial measurement units for orientation and acceleration
- **Force/Torque Sensors**: Simulate joint force and torque measurements
- **GPS Sensors**: Simulate global positioning for outdoor navigation
- **Contact Sensors**: Simulate contact switches and tactile sensing

### Sensor Plugin Architecture

Gazebo's sensor simulation is based on a plugin architecture that allows customization:

- **Sensor Models**: Define the physical properties and noise characteristics
- **Render Engine Integration**: Use Ogre3D for camera and depth sensor simulation
- **Physics Engine Integration**: Use physics simulation for contact and force sensing
- **ROS 2 Bridges**: Publish sensor data to ROS 2 topics with appropriate message types
- **Custom Plugins**: Extend functionality with custom sensor models

### Sensor Noise Modeling

Realistic sensor simulation requires accurate modeling of sensor noise and limitations:

- **Gaussian Noise**: Model sensor measurement uncertainty
- **Bias and Drift**: Simulate long-term sensor inaccuracies
- **Resolution Limits**: Model quantization and discretization effects
- **Environmental Factors**: Model weather, lighting, and interference effects
- **Cross-Sensor Effects**: Model interference between different sensors

### ROS 2 Integration

Gazebo seamlessly integrates with ROS 2 for sensor data publication:

- **Message Types**: Use standard ROS 2 message types (sensor_msgs/LaserScan, sensor_msgs/Image, sensor_msgs/Imu, etc.)
- **Topic Names**: Follow ROS 2 conventions for sensor topic naming
- **TF Frames**: Publish appropriate coordinate frame transforms for sensor data
- **QoS Settings**: Configure appropriate Quality of Service settings for real-time performance

## Examples

### LiDAR Sensor Configuration in URDF

```xml
<?xml version="1.0"?>
<robot name="humanoid_with_lidar">
  <link name="lidar_mount">
    <visual>
      <geometry>
        <cylinder radius="0.05" length="0.05"/>
      </geometry>
      <material name="black">
        <color rgba="0 0 0 1"/>
      </material>
    </visual>
    <collision>
      <geometry>
        <cylinder radius="0.05" length="0.05"/>
      </geometry>
    </collision>
    <inertial>
      <mass value="0.1"/>
      <inertia ixx="0.0001" ixy="0" ixz="0" iyy="0.0001" iyz="0" izz="0.0001"/>
    </inertial>
  </link>

  <joint name="lidar_joint" type="fixed">
    <parent link="torso"/>
    <child link="lidar_mount"/>
    <origin xyz="0 0 0.4" rpy="0 0 0"/>  <!-- Mount on torso at head height -->
  </joint>

  <gazebo reference="lidar_mount">
    <sensor name="laser" type="ray">
      <always_on>true</always_on>
      <visualize>true</visualize>
      <update_rate>10</update_rate>
      <ray>
        <scan>
          <horizontal>
            <samples>360</samples>
            <resolution>1</resolution>
            <min_angle>-3.14159</min_angle>  <!-- -π radians -->
            <max_angle>3.14159</max_angle>    <!-- π radians -->
          </horizontal>
        </scan>
        <range>
          <min>0.1</min>
          <max>30.0</max>
          <resolution>0.01</resolution>
        </range>
      </ray>
      <plugin name="laser_controller" filename="libgazebo_ros_ray_sensor.so">
        <ros>
          <namespace>/laser</namespace>
          <remapping>~/out:=scan</remapping>
        </ros>
        <output_type>sensor_msgs/LaserScan</output_type>
        <frame_name>lidar_mount</frame_name>
      </plugin>
    </sensor>
  </gazebo>
</robot>
```

### Depth Camera Configuration

```xml
<gazebo reference="camera_mount">
  <sensor name="depth_camera" type="depth">
    <always_on>true</always_on>
    <visualize>true</visualize>
    <update_rate>30</update_rate>
    <camera name="head">
      <horizontal_fov>1.047</horizontal_fov>  <!-- 60 degrees -->
      <image>
        <width>640</width>
        <height>480</height>
        <format>R8G8B8</format>
      </image>
      <clip>
        <near>0.1</near>
        <far>10</far>
      </clip>
      <noise>
        <type>gaussian</type>
        <mean>0.0</mean>
        <stddev>0.007</stddev>
      </noise>
    </camera>
    <plugin name="camera_controller" filename="libgazebo_ros_openni_kinect.so">
      <baseline>0.2</baseline>
      <always_on>true</always_on>
      <update_rate>30.0</update_rate>
      <camera_name>camera</camera_name>
      <image_topic_name>rgb/image_raw</image_topic_name>
      <depth_image_topic_name>depth/image_raw</depth_image_topic_name>
      <point_cloud_topic_name>depth/points</point_cloud_topic_name>
      <camera_info_topic_name>rgb/camera_info</camera_info_topic_name>
      <depth_image_camera_info_topic_name>depth/camera_info</depth_image_camera_info_topic_name>
      <point_cloud_cutoff>0.5</point_cloud_cutoff>
      <point_cloud_cutoff_max>3.0</point_cloud_cutoff_max>
      <Cx_prime>0</Cx_prime>
      <Cx>320.5</Cx>
      <Cy>240.5</Cy>
      <focal_length>320.0</focal_length>
      <hack_baseline>0.07</hack_baseline>
      <distortion_k1>0.0</distortion_k1>
      <distortion_k2>0.0</distortion_k2>
      <distortion_k3>0.0</distortion_k3>
      <distortion_t1>0.0</distortion_t1>
      <distortion_t2>0.0</distortion_t2>
      <depth_registration>false</depth_registration>
      <depth_output_uri>depth</depth_output_uri>
      <rgb_output_uri>rgb</rgb_output_uri>
      <frame_name>camera_mount</frame_name>
      <min_depth>0.1</min_depth>
      <max_depth>10.0</max_depth>
      <point_cloud_transport>raw</point_cloud_transport>
      <ros>
        <namespace>/camera</namespace>
        <remapping>rgb/image_raw:=image_raw</remapping>
        <remapping>rgb/camera_info:=camera_info</remapping>
        <remapping>depth/image_raw:=depth/image_raw</remapping>
      </ros>
    </plugin>
  </sensor>
</gazebo>
```

### IMU Sensor Configuration

```xml
<gazebo reference="imu_link">
  <sensor name="imu_sensor" type="imu">
    <always_on>true</always_on>
    <update_rate>100</update_rate>
    <visualize>false</visualize>
    <imu>
      <angular_velocity>
        <x>
          <noise type="gaussian">
            <mean>0.0</mean>
            <stddev>2e-4</stddev>
            <bias_mean>0.0000075</bias_mean>
            <bias_stddev>0.0000008</bias_stddev>
          </noise>
        </x>
        <y>
          <noise type="gaussian">
            <mean>0.0</mean>
            <stddev>2e-4</stddev>
            <bias_mean>0.0000075</bias_mean>
            <bias_stddev>0.0000008</bias_stddev>
          </noise>
        </y>
        <z>
          <noise type="gaussian">
            <mean>0.0</mean>
            <stddev>2e-4</stddev>
            <bias_mean>0.0000075</bias_mean>
            <bias_stddev>0.0000008</bias_stddev>
          </noise>
        </z>
      </angular_velocity>
      <linear_acceleration>
        <x>
          <noise type="gaussian">
            <mean>0.0</mean>
            <stddev>1.7e-2</stddev>
            <bias_mean>0.1</bias_mean>
            <bias_stddev>0.001</bias_stddev>
          </noise>
        </x>
        <y>
          <noise type="gaussian">
            <mean>0.0</mean>
            <stddev>1.7e-2</stddev>
            <bias_mean>0.1</bias_mean>
            <bias_stddev>0.001</bias_stddev>
          </noise>
        </y>
        <z>
          <noise type="gaussian">
            <mean>0.0</mean>
            <stddev>1.7e-2</stddev>
            <bias_mean>0.1</bias_mean>
            <bias_stddev>0.001</bias_stddev>
          </noise>
        </z>
      </linear_acceleration>
    </imu>
    <plugin name="imu_plugin" filename="libgazebo_ros_imu_sensor.so">
      <ros>
        <namespace>/imu</namespace>
        <remapping>~/out:=data</remapping>
      </ros>
      <frame_name>imu_link</frame_name>
      <topic_name>data</topic_name>
      <body_name>imu_link</body_name>
      <update_rate>100</update_rate>
      <gaussian_noise>0.01</gaussian_noise>
      <accel_gaussian_noise>0.017</accel_gaussian_noise>
      <rate_gaussian_noise>0.002</rate_gaussian_noise>
      <resolution>0.0</resolution>
    </plugin>
  </sensor>
</gazebo>
```

### Python Script to Process Simulated Sensor Data

```python
#!/usr/bin/env python3
# sensor_processor.py
import rclpy
from rclpy.node import Node
from sensor_msgs.msg import LaserScan, Image, Imu, PointCloud2
from cv_bridge import CvBridge
import numpy as np
import math

class SensorProcessor(Node):
    def __init__(self):
        super().__init__('sensor_processor')

        # Initialize CV bridge
        self.cv_bridge = CvBridge()

        # LiDAR subscriber
        self.lidar_sub = self.create_subscription(
            LaserScan,
            '/laser/scan',
            self.lidar_callback,
            10
        )

        # Camera subscriber
        self.camera_sub = self.create_subscription(
            Image,
            '/camera/rgb/image_raw',
            self.camera_callback,
            10
        )

        # IMU subscriber
        self.imu_sub = self.create_subscription(
            Imu,
            '/imu/data',
            self.imu_callback,
            10
        )

        # Point cloud subscriber
        self.pc_sub = self.create_subscription(
            PointCloud2,
            '/camera/depth/points',
            self.pointcloud_callback,
            10
        )

        # Process rates
        self.lidar_count = 0
        self.camera_count = 0
        self.imu_count = 0
        self.pc_count = 0

        self.get_logger().info('Sensor Processor initialized')

    def lidar_callback(self, msg):
        """Process LiDAR scan data"""
        self.lidar_count += 1

        # Calculate distance to nearest obstacle
        valid_ranges = [r for r in msg.ranges if not math.isnan(r) and r > msg.range_min]

        if valid_ranges:
            min_distance = min(valid_ranges)

            # Check for obstacles within 1 meter
            obstacles = [r for r in valid_ranges if r < 1.0]
            obstacle_percentage = len(obstacles) / len(valid_ranges) * 100

            self.get_logger().debug(
                f'LiDAR - Nearest obstacle: {min_distance:.2f}m, '
                f'Obstacle density: {obstacle_percentage:.1f}%'
            )
        else:
            self.get_logger().debug('LiDAR - No valid ranges detected')

        # Log every 10th scan
        if self.lidar_count % 10 == 0:
            self.get_logger().info(f'Processed {self.lidar_count} LiDAR scans')

    def camera_callback(self, msg):
        """Process camera image data"""
        self.camera_count += 1

        try:
            # Convert ROS Image to OpenCV
            cv_image = self.cv_bridge.imgmsg_to_cv2(msg, desired_encoding='bgr8')

            # Basic image processing example - calculate average brightness
            avg_brightness = np.mean(cv_image)

            # Log image info
            height, width = cv_image.shape[:2]
            self.get_logger().debug(
                f'Camera - Image: {width}x{height}, Avg brightness: {avg_brightness:.2f}'
            )

            # Example: Detect edges (simplified)
            gray = cv2.cvtColor(cv_image, cv2.COLOR_BGR2GRAY)
            edges = cv2.Canny(gray, 50, 150)

            # Count edge pixels as a simple feature
            edge_density = np.sum(edges > 0) / (height * width) * 100
            self.get_logger().debug(f'Edge density: {edge_density:.2f}%')

        except Exception as e:
            self.get_logger().error(f'Error processing camera image: {e}')

        # Log every 30th image (at 30Hz, this is every second)
        if self.camera_count % 30 == 0:
            self.get_logger().info(f'Processed {self.camera_count} camera images')

    def imu_callback(self, msg):
        """Process IMU data"""
        self.imu_count += 1

        # Extract orientation (quaternion)
        orientation = msg.orientation
        # Convert quaternion to Euler angles for easier interpretation
        # (simplified - in practice, use proper quaternion math)
        euler_roll = math.atan2(
            2.0 * (orientation.w * orientation.x + orientation.y * orientation.z),
            1.0 - 2.0 * (orientation.x * orientation.x + orientation.y * orientation.y)
        )

        euler_pitch = math.asin(
            2.0 * (orientation.w * orientation.y - orientation.z * orientation.x)
        )

        euler_yaw = math.atan2(
            2.0 * (orientation.w * orientation.z + orientation.x * orientation.y),
            1.0 - 2.0 * (orientation.y * orientation.y + orientation.z * orientation.z)
        )

        # Extract linear acceleration
        linear_acc = msg.linear_acceleration
        total_acc = math.sqrt(
            linear_acc.x**2 + linear_acc.y**2 + linear_acc.z**2
        )

        self.get_logger().debug(
            f'IMU - Roll: {math.degrees(euler_roll):.1f}°, '
            f'Pitch: {math.degrees(euler_pitch):.1f}°, '
            f'Yaw: {math.degrees(euler_yaw):.1f}°, '
            f'Total acc: {total_acc:.2f} m/s²'
        )

        # Log every 100th IMU reading (at 100Hz, this is every second)
        if self.imu_count % 100 == 0:
            self.get_logger().info(f'Processed {self.imu_count} IMU readings')

    def pointcloud_callback(self, msg):
        """Process point cloud data"""
        self.pc_count += 1

        # For simplicity, we'll just count the number of points
        # In practice, you'd parse the PointCloud2 message properly
        point_count = msg.width * msg.height

        # Calculate approximate density
        if msg.width > 0 and msg.height > 0:
            density = point_count / (msg.width * msg.height)
            self.get_logger().debug(
                f'Point Cloud - Points: {point_count}, Density: {density:.2f} points/pixel'
            )

        # Log every 10th point cloud (assuming 10Hz)
        if self.pc_count % 10 == 0:
            self.get_logger().info(f'Processed {self.pc_count} point clouds')

def main(args=None):
    rclpy.init(args=args)

    processor = SensorProcessor()

    try:
        rclpy.spin(processor)
    except KeyboardInterrupt:
        processor.get_logger().info('Shutting down sensor processor...')
    finally:
        processor.destroy_node()
        rclpy.shutdown()

if __name__ == '__main__':
    main()
```

### Gazebo Sensor Launch File

```xml
<!-- launch/sensor_simulation.launch.py -->
<launch>
  <!-- Arguments -->
  <arg name="world" default="empty" description="Choose one of: empty, willowgarage, ..."/>
  <arg name="use_sim_time" default="true" description="Use simulation time for robot controllers"/>

  <!-- Set environment variable for ROS 2 to use SIM time -->
  <env name="USE_SIM_TIME" value="$(var use_sim_time)"/>

  <!-- Start Gazebo server with our world -->
  <node name="gzserver" pkg="gazebo_ros" exec="gzserver"
        args="$(find-pkg-share my_humanoid_description)/worlds/sensor_test_world.sdf -u">
    <param name="use_sim_time" value="$(var use_sim_time)"/>
  </node>

  <!-- Start Gazebo client -->
  <node name="gzclient" pkg="gazebo_ros" exec="gzclient"/>

  <!-- Spawn robot with sensors in Gazebo -->
  <node name="spawn_robot" pkg="gazebo_ros" exec="spawn_entity.py"
        args="-entity sensor_humanoid
              -file $(find-pkg-share my_humanoid_description)/urdf/sensor_humanoid.urdf
              -x 0 -y 0 -z 1"/>

  <!-- Robot State Publisher -->
  <node pkg="robot_state_publisher" exec="robot_state_publisher" name="robot_state_publisher">
    <param name="use_sim_time" value="$(var use_sim_time)"/>
    <param name="robot_description" value="$(file $(find-pkg-share my_humanoid_description)/urdf/sensor_humanoid.urdf)"/>
  </node>

  <!-- Start sensor processor -->
  <node pkg="my_sensor_package" exec="sensor_processor.py" name="sensor_processor">
    <param name="use_sim_time" value="$(var use_sim_time)"/>
  </node>

</launch>
```

## Hands-on

### Exercise 1: Implement LiDAR Obstacle Detection

Create a LiDAR-based obstacle detection system:

```python
#!/usr/bin/env python3
# lidar_obstacle_detector.py
import rclpy
from rclpy.node import Node
from sensor_msgs.msg import LaserScan
from geometry_msgs.msg import Twist
import math

class LidarObstacleDetector(Node):
    def __init__(self):
        super().__init__('lidar_obstacle_detector')

        # Parameters
        self.declare_parameter('safety_distance', 0.5)  # meters
        self.declare_parameter('detection_angle', 30)   # degrees (half-angle)
        self.declare_parameter('linear_speed', 0.2)     # m/s
        self.declare_parameter('angular_speed', 0.5)    # rad/s

        self.safety_distance = self.get_parameter('safety_distance').value
        self.detection_angle = math.radians(
            self.get_parameter('detection_angle').value
        )
        self.linear_speed = self.get_parameter('linear_speed').value
        self.angular_speed = self.get_parameter('angular_speed').value

        # Subscribers
        self.lidar_sub = self.create_subscription(
            LaserScan,
            '/laser/scan',
            self.lidar_callback,
            10
        )

        # Publisher for robot commands
        self.cmd_vel_pub = self.create_publisher(Twist, '/cmd_vel', 10)

        # Timer for control loop
        self.timer = self.create_timer(0.1, self.control_loop)  # 10Hz

        # State
        self.obstacle_detected = False
        self.obstacle_distance = float('inf')
        self.obstacle_angle = 0.0

        self.get_logger().info(
            f'LiDAR Obstacle Detector initialized with '
            f'safety distance: {self.safety_distance}m, '
            f'detection angle: {math.degrees(self.detection_angle)}°'
        )

    def lidar_callback(self, msg):
        """Process LiDAR scan to detect obstacles"""
        # Calculate the start and end indices for the forward sector
        angle_min = msg.angle_min
        angle_increment = msg.angle_increment
        angle_max = msg.angle_max

        # Calculate indices for the forward +/- detection_angle sector
        start_angle = -self.detection_angle
        end_angle = self.detection_angle

        start_idx = max(0, int((start_angle - angle_min) / angle_increment))
        end_idx = min(len(msg.ranges), int((end_angle - angle_min) / angle_increment))

        # Find the minimum distance in the forward sector
        min_distance = float('inf')
        min_angle = 0.0
        obstacle_found = False

        for i in range(start_idx, end_idx):
            if i < len(msg.ranges):
                distance = msg.ranges[i]
                if not math.isnan(distance) and distance < msg.range_min:
                    continue  # Skip out-of-range values

                if not math.isnan(distance) and distance < min_distance:
                    min_distance = distance
                    min_angle = angle_min + i * angle_increment
                    obstacle_found = True

        # Update state
        self.obstacle_detected = obstacle_found and min_distance < self.safety_distance
        self.obstacle_distance = min_distance if obstacle_found else float('inf')
        self.obstacle_angle = min_angle if obstacle_found else 0.0

        # Log obstacle detection
        if self.obstacle_detected:
            self.get_logger().warn(
                f'OBSTACLE DETECTED: Distance {self.obstacle_distance:.2f}m, '
                f'Angle {math.degrees(self.obstacle_angle):.1f}°'
            )
        else:
            self.get_logger().debug(
                f'Clear ahead: Nearest obstacle {self.obstacle_distance:.2f}m'
            )

    def control_loop(self):
        """Main control loop"""
        cmd_vel = Twist()

        if self.obstacle_detected:
            # Obstacle detected - stop or turn
            if self.obstacle_angle < 0:
                # Obstacle on the left - turn right
                cmd_vel.linear.x = 0.0
                cmd_vel.angular.z = -abs(self.angular_speed)
                self.get_logger().info('Turning right to avoid obstacle')
            elif self.obstacle_angle > 0:
                # Obstacle on the right - turn left
                cmd_vel.linear.x = 0.0
                cmd_vel.angular.z = abs(self.angular_speed)
                self.get_logger().info('Turning left to avoid obstacle')
            else:
                # Obstacle straight ahead - turn right by default
                cmd_vel.linear.x = 0.0
                cmd_vel.angular.z = -abs(self.angular_speed)
                self.get_logger().info('Turning right to avoid obstacle ahead')
        else:
            # No obstacle - move forward
            cmd_vel.linear.x = self.linear_speed
            cmd_vel.angular.z = 0.0
            self.get_logger().info(f'Moving forward at {self.linear_speed} m/s')

        # Publish command
        self.cmd_vel_pub.publish(cmd_vel)

def main(args=None):
    rclpy.init(args=args)

    detector = LidarObstacleDetector()

    try:
        print("LiDAR Obstacle Detector running...")
        print("Robot will move forward until obstacle is detected within safety distance")
        print("Press Ctrl+C to stop")
        rclpy.spin(detector)
    except KeyboardInterrupt:
        detector.get_logger().info('Shutting down obstacle detector...')
    finally:
        # Stop the robot
        stop_msg = Twist()
        detector.cmd_vel_pub.publish(stop_msg)
        detector.destroy_node()
        rclpy.shutdown()

if __name__ == '__main__':
    main()
```

### Exercise 2: Camera-based Object Detection

Implement a basic camera-based object detection system:

```python
#!/usr/bin/env python3
# camera_object_detector.py
import rclpy
from rclpy.node import Node
from sensor_msgs.msg import Image, CameraInfo
from geometry_msgs.msg import Point
from cv_bridge import CvBridge
import cv2
import numpy as np

class CameraObjectDetector(Node):
    def __init__(self):
        super().__init__('camera_object_detector')

        # Initialize CV bridge
        self.cv_bridge = CvBridge()

        # Subscribers
        self.image_sub = self.create_subscription(
            Image,
            '/camera/rgb/image_raw',
            self.image_callback,
            10
        )

        self.camera_info_sub = self.create_subscription(
            CameraInfo,
            '/camera/rgb/camera_info',
            self.camera_info_callback,
            10
        )

        # Publisher for detected object positions
        self.object_pos_pub = self.create_publisher(Point, '/detected_object', 10)

        # Parameters
        self.declare_parameter('color_lower_hsv', [0, 50, 50])  # Red color lower bound
        self.declare_parameter('color_upper_hsv', [10, 255, 255])  # Red color upper bound
        self.declare_parameter('min_area', 500)  # Minimum area for object detection

        # Color range for detection (will be updated from parameters)
        self.color_lower = np.array([0, 50, 50])
        self.declare_parameter('color_lower_hsv', [0, 50, 50])
        param_value = self.get_parameter('color_lower_hsv').value
        if param_value:
            self.color_lower = np.array(param_value)

        self.color_upper = np.array([10, 255, 255])
        param_value = self.get_parameter('color_upper_hsv').value
        if param_value:
            self.color_upper = np.array(param_value)

        self.min_area = self.get_parameter('min_area').value

        # Camera parameters (will be filled from camera_info)
        self.camera_matrix = None
        self.dist_coeffs = None

        # Processing state
        self.latest_image = None

        self.get_logger().info(
            f'Camera Object Detector initialized with color range: '
            f'{self.color_lower} to {self.color_upper}, '
            f'min area: {self.min_area}'
        )

    def camera_info_callback(self, msg):
        """Process camera info to get intrinsic parameters"""
        self.camera_matrix = np.array(msg.k).reshape(3, 3)
        self.dist_coeffs = np.array(msg.d)

    def image_callback(self, msg):
        """Process camera image for object detection"""
        try:
            # Convert ROS Image to OpenCV
            cv_image = self.cv_bridge.imgmsg_to_cv2(msg, desired_encoding='bgr8')

            # Blur the image to reduce noise
            blurred = cv2.GaussianBlur(cv_image, (11, 11), 0)

            # Convert to HSV color space
            hsv = cv2.cvtColor(blurred, cv2.COLOR_BGR2HSV)

            # Create mask for the target color
            mask = cv2.inRange(hsv, self.color_lower, self.color_upper)

            # Apply morphological operations to clean up the mask
            mask = cv2.erode(mask, None, iterations=2)
            mask = cv2.dilate(mask, None, iterations=2)

            # Find contours in the mask
            contours, _ = cv2.findContours(
                mask.copy(), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE
            )

            if contours:
                # Find the largest contour (assumed to be the target object)
                largest_contour = max(contours, key=cv2.contourArea)

                # Check if the contour is large enough
                if cv2.contourArea(largest_contour) > self.min_area:
                    # Calculate the center of the contour
                    moments = cv2.moments(largest_contour)
                    if moments['m00'] != 0:
                        center_x = int(moments['m10'] / moments['m00'])
                        center_y = int(moments['m01'] / moments['m00'])

                        # Calculate the bounding rectangle
                        x, y, w, h = cv2.boundingRect(largest_contour)

                        # Create a point message with normalized coordinates
                        # (normalized to -1 to 1 range where 0,0 is center of image)
                        height, width = cv_image.shape[:2]
                        norm_x = (2.0 * center_x / width) - 1.0
                        norm_y = 1.0 - (2.0 * center_y / height)  # Invert Y axis

                        object_point = Point()
                        object_point.x = norm_x
                        object_point.y = norm_y
                        object_point.z = cv2.contourArea(largest_contour) / (width * height)  # Relative size

                        # Publish the detected object
                        self.object_pos_pub.publish(object_point)

                        self.get_logger().info(
                            f'Object detected at ({norm_x:.2f}, {norm_y:.2f}), '
                            f'area: {cv2.contourArea(largest_contour):.0f}px²'
                        )

                        # Draw detection on image for visualization
                        cv2.circle(cv_image, (center_x, center_y), 10, (0, 255, 0), -1)
                        cv2.rectangle(cv_image, (x, y), (x + w, y + h), (0, 255, 0), 2)

            # Display the resulting frame
            cv2.imshow('Camera Object Detection', cv_image)
            cv2.waitKey(1)

        except Exception as e:
            self.get_logger().error(f'Error processing image: {e}')

def main(args=None):
    rclpy.init(args=args)

    detector = CameraObjectDetector()

    try:
        print("Camera Object Detector running...")
        print("Place a red object in front of the camera to detect it")
        print("Press Ctrl+C to stop")
        rclpy.spin(detector)
    except KeyboardInterrupt:
        detector.get_logger().info('Shutting down camera object detector...')
    finally:
        cv2.destroyAllWindows()
        detector.destroy_node()
        rclpy.shutdown()

if __name__ == '__main__':
    main()
```

## Summary

Simulating sensors in Gazebo provides a realistic testing environment for perception algorithms before deployment on physical robots. Accurate simulation of LiDAR, cameras, and IMU sensors allows developers to validate their algorithms in a safe and repeatable environment.

Key takeaways from this chapter:
- Sensor simulation requires careful modeling of noise and physical characteristics
- LiDAR sensors provide 2D/3D range data for navigation and mapping
- Cameras and depth sensors enable visual perception and 3D reconstruction
- IMU sensors provide orientation and acceleration data for state estimation
- ROS 2 integration allows seamless integration with perception algorithms

This foundation in sensor simulation prepares you for more advanced perception and navigation tasks in humanoid robotics.