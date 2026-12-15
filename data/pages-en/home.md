# Chapter 1: Safety Operating Standards

## 1. Safety Instructions

- Before operating this series of equipment, please read this manual in detail.

- This series of equipment is only for use by professionals or trained personnel.

- When operating, do not touch exposed circuits or interfaces to prevent electric shock.

- Ensure the equipment working environment has good ventilation, and keep away from water sources and flammable materials.

- Before performing any maintenance or cleaning, please ensure that the device is switched off.

---

# Chapter 2: Product Overview

## 2. Overview

This series of devices is a high-end communication device featuring advanced embedded technology and excellent hardware and software architecture, specifically designed for scenarios requiring large-scale SMS sending tasks. It integrates multiple independent SMS sending modules, supports the insertion of multiple SIM cards simultaneously, and these modules not only possess efficient and parallel processing capabilities but can also intelligently switch between multiple SIM cards based on pre-defined strategies, thereby maximizing sending efficiency and optimizing cost-effectiveness. It supports various network standards, enabling it to adapt to different operators and regions' communication standards, and possesses good scalability and compatibility. The device is equipped with an intuitive web management interface, making it easy for users to monitor, manage, and send/receive SMS. Furthermore, this series of devices also has seamless connectivity with the SMS server IMFS. Users can use the IMFS SMS server to batch send SMS tasks, and the device will automatically receive and execute these tasks, achieving efficient and accurate SMS sending. This feature allows the device to easily integrate into a wider range of SMS service platforms, providing users with more flexible and convenient services.

This series of devices includes various models: XPM-H1U-16-64-EC25EUX, XPM-H1U-32-32-M26, XPM-H1U-32-32-EG91NAX, XPM-H1U-8-8-M26, XPM-H1U-16-16-M26, XPM-H1U-32-32-M26, XPM-H2U-32-128-M26, XPM-H2U-32-256-M26, XPM-H2U-64-64-M26, XPM-H2U-32-128-EC25EC, XPM-H2U-32-256-EC20CE, XPM-H2U-64-64-EG91NAX, XPM-F2U-64-256-EG91NAX, XPM-F2U-64-256-M26, XPM-F2U-64-512-M26, XPM-F2U-64-512-EG91NAX. These models have essentially the same functionality, but differ in the number of ports and the maximum number of SIM cards they can accommodate.

| Model Number | Number of ports | Maximum SIM card capacity | Each port can accommodate a certain number of SIM cards |
| --- | --- | --- | --- |
| XPM-H1U-16-64-EC25EUX | 16 | 64 | 4 |
| XPM-H1U-32-32-M26 | 32 | 32 | 1 |
| XPM-H1U-32-32-EG91NAX | 32 | 32 | 1 |
| XPM-H1U-8-8-M26 | 8 | 8 | 1 |
| XPM-H1U-16-16-M26 | 16 | 16 | 1 |
| XPM-H1U-32-32-M26 | 32 | 32 | 1 |
| XPM-H2U-32-128-M26 | 32 | 128 | 4 |
| XPM-H2U-32-256-M26 | 32 | 256 | 8 |
| XPM-F1U-64-64-M26 | 64 | 64 | 1 |
| XPM-H2U-32-128-EC25EC | 32 | 128 | 4 |
| XPM-H2U-32-256-EC20CE | 32 | 256 | 8 |
| XPM-F2U-64-256-M26 | 64 | 256 | 4 |
| XPM-F2U-64-512-M26 | 64 | 512 | 8 |
| XPM-F2U-64-512-EG91NAX | 64 | 512 | 8 |

## 3. Function Features

- SMS: receive, send

- Smart SIM card switching

- Base station intelligent switching

- SIM card anti-lock

- Total online duration

- Number of SMS messages that have not been delivered consecutively

- Number of SMS messages not delivered

- Total number of SMS failed transmissions

- Total number of SMS sent

- Number of times SMS sending failed consecutively

- Total number of SMS received

- Error code for SMS module

- Number of port-to-port connections

- Use in specific time slots

- Maximum SMS sent per day, per month, and cumulative

- Simulate online access

- SIM cards send and receive SMS

- IMFS (SMS server)

- AT and USSD commands

- PIN Code Management

- Web Management

## 4.Product Appearance

![说明书插图](../images-en/image1.jpeg)
![说明书插图](../images-en/image2.jpeg)
XPM-H2U Product Appearance Diagram

4.1 XPM-H2U Interface and Indicator Light Introduction

XPM-H2U Front Panel Diagram, as shown in Figure 4.1-1

![说明书插图](../images-en/image3.png)
4.1-1 XPM-H2U Front Panel Diagram

Front panel interface and indicator light instructions

| Name | Instructions |
| --- | --- |
| Serial port | Serial port, for local maintenance |
| Reset | Reset button, long press to restore default factory settings |
| Power indicator light | Normal: Power is normally supplied<br>Turn off: Power is disconnected |

- Serial port

- Reset button

- Power indicator light

XPM-H2U Rear View Diagram, as shown in Figure 4.1-2

![说明书插图](../images-en/image4.png)
4.1-2 XPM-H2U Rear View Diagram

Rear panel interface specifications

| Name | Instructions |
| --- | --- |
| WAN | In routing mode, the uplink Ethernet port is used to connect to upstream switches or routers in bridging mode. |
| Power switch | Users can turn on and off the device's power. |
| Power Interface | DC power input interface |

## 5. Instruction Manual

Using XPM-H1U-8-8-EG91NAX as an example

| Model Number | XPM-H1U-8-8-EG91NAX |
| --- | --- |
| Number of ports | 8 |
| Frequency band | WCDMA: B2/4/5<br>LTE-FDD: B2/4/5/12/13/25/26 |
| Network protocols | DHCP<br>NTP/Telnet/HTTP/FTP/TFTP<br>IMFS |
| Interface | 1 WAN 1000Base-SX(TODO) Ethernet(RJ-45 connector)<br>1 Console (USB) |
| LED light | 1 power light and 1 status running indicator light |
| Power | Input voltage: 12V-7A |
| Runtime Environment | Operating temperature: -40℃~75℃ (working)<br>Operating humidity: 5%~95% RH (non-condensing) |
| Warranty Period | 3 years |

---

# Chapter 3: Environment Configuration

## 3. Setting up the device environment

### 3.1 Device Connection

（1）Continue with the antenna

（2）Connect to power

（3）One end of the cable is connected to the device's WAN port, and the other end is connected to the router or switch's LAN port.

### 3.2 Access Device Page

The device's WAN port defaults to DHCP mode. After power-on, it automatically connects to the network management system. You can directly access the device's local WEB UI using the remote desktop address.

### 3.3 LED display

| Lamp Name | Effect |
| --- | --- |
| Power indicator light | Display whether the device is running |
| Running status light | Display whether this slot is currently inserting or removing a card |

---

### 4.1 Login

Open the browser, enter the URL http://192.168.0.104/, enter the username and password. The default username and password are both "root".

The login page is shown in Figure 4.1-1.

![说明书插图](../images-en/image5.png)
Figure 4.1-1 Web Login Interface

---

### 4.2 Header Information

##### 4.2.1 Important Status Information

Includes functionality search button, License status, module model, software version, alarm information, port information, card information, SMS business information, see figures 4.2.1-1, 4.2.1-2, 4.2.1-3, 4.2.1-4, 4.2.1-5, 4.2.1-6

Figure 4.2.1-1 Interface Header Information

![说明书插图](../images-en/image6.png)
Figure 4.2.1-2

![说明书插图](../images-en/image7.png)
![说明书插图](../images-en/image8.png)
![说明书插图](../images-en/image9.png)
![说明书插图](../images-en/image10.png)
Figure 4.2.1-3 Alarm Information	Figure 4.2.1-4 Port Information	Figure 4.2.1-5 Card Information	Figure 4.2.1-6 MMS Business Information

##### 4.2.2 Language Switching

The system supports switching between Chinese and English. Please refer to Figure 4.2.2-1 and Figure 4.2.2-2 for specific switching details.

![说明书插图](../images-en/image11.png)
Figure 4.2.2-1

![说明书插图](../images-en/image12.png)
Figure 4.2.2-2

##### 4.2.3 Change Password

Modify login password, specific operations can be found in Figure 4.2.3-1 and Figure 4.2.3-2.

![说明书插图](../images-en/image13.png)
Figure 4.2.3-1

![说明书插图](../images-en/image14.png)
Figure 4.2.3-2

##### 4.2.4 Log Out

Log out the current user, see Figure 4.2.4-1

![说明书插图](../images-en/image15.png)
Figure 4.2.4-1
