# Hackathon_1

This repository contains the implementation of the ROS 2 Humanoid Robotics Book, an educational resource teaching ROS 2 as the middleware nervous system for humanoid robots and Physical AI agents.

## Project Overview

The ROS 2 Humanoid Robotics Book is built using Docusaurus and consists of three comprehensive chapters:

1. **Chapter 1: ROS 2 Foundations for Humanoids** - Covers the fundamentals of ROS 2 architecture including nodes, topics, services, actions, and DDS communication
2. **Chapter 2: Python Agents with rclpy** - Focuses on practical implementation with Python, connecting AI logic to robot motion
3. **Chapter 3: Humanoid Modeling with URDF** - Teaches how to create URDF files to model humanoid robots with links, joints, and sensors

## Website

The educational content is hosted as a Docusaurus website in the `website/` directory. To run it locally:

```bash
cd website
npm install
npm start
```

## Structure

- `website/` - Docusaurus project containing the educational content
- `specs/001-ros2-humanoid-book/` - Specification, plan, and task files for the project
- `history/prompts/` - Prompt History Records documenting the development process

## Features

- Educational content designed for students with Python/AI basics entering robotics
- Hands-on exercises with practical examples
- Complete ROS 2 implementation with rclpy
- URDF modeling examples for humanoid robots
- Proper documentation structure with Overview, Concepts, Examples, Hands-on, and Summary sections