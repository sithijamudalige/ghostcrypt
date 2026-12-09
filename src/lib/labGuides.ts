export interface LabExerciseQuestion {
  question: string;
  answer: string;
}

export interface LabCurriculum {
  category: "CCNA Routing" | "CCNA Switching" | "Cisco Platform" | "Data Science & Telemetry";
  difficulty: "Beginner" | "Intermediate";
  estimatedTime: string;
  introduction: string;
  objectives: string[];
  prerequisites: string[];
  tools: string[];
  topologyAscii: string;
  configurationSteps: string[];
  cliOrCode: string;
  verificationCommands: string[];
  expectedOutput: string;
  troubleshooting: Array<{ issue: string; fix: string }>;
  exercises: LabExerciseQuestion[];
}

export const LAB_CURRICULUM: Record<string, LabCurriculum> = {
  // 1. STATIC ROUTING
  "bb27f721-a635-48f9-8173-9cd13b4e7cd8": {
    category: "CCNA Routing",
    difficulty: "Beginner",
    estimatedTime: "35 mins",
    introduction:
      "Multi-hop static routing teaches how enterprise routers forward packets across intermediate transit networks without relying on dynamic routing protocols. In this lab, you configure static routes with next-hop IP addresses across three routers and verify end-to-end reachability.",
    objectives: [
      "Configure IPv4 addressing on LAN and WAN router interfaces.",
      "Implement next-hop static routes for non-directly connected subnets.",
      "Configure a default static route (0.0.0.0/0) toward the edge router.",
      "Verify forwarding paths using routing tables and ICMP traceroute.",
    ],
    prerequisites: [
      "Basic IPv4 subnetting and CIDR notation (/24, /30)",
      "Understanding of default gateway and Layer 3 packet forwarding",
    ],
    tools: ["Cisco Packet Tracer 8.x+", "Included STATIC ROUTING.pkt & PDF Lab Guide"],
    topologyAscii: `[PC-A 192.168.1.10/24] --- [R1] === 10.0.12.0/30 === [R2] === 10.0.23.0/30 === [R3] --- [PC-B 192.168.3.10/24]`,
    configurationSteps: [
      "Assign IP addresses and enable (no shutdown) all GigabitEthernet/Serial interfaces on R1, R2, and R3.",
      "On R1, add static routes for 10.0.23.0/30 and 192.168.3.0/24 pointing to R2's transit IP.",
      "On R2, add static routes for 192.168.1.0/24 (via R1) and 192.168.3.0/24 (via R3).",
      "On R3, add return static routes for 10.0.12.0/30 and 192.168.1.0/24 pointing to R2.",
    ],
    cliOrCode: `R1(config)# ip route 192.168.3.0 255.255.255.0 10.0.12.2
R2(config)# ip route 192.168.1.0 255.255.255.0 10.0.12.1
R2(config)# ip route 192.168.3.0 255.255.255.0 10.0.23.2
R3(config)# ip route 192.168.1.0 255.255.255.0 10.0.23.1`,
    verificationCommands: [
      "show ip route static",
      "show ip interface brief",
      "ping 192.168.3.10",
      "traceroute 192.168.3.10",
    ],
    expectedOutput: `S    192.168.3.0/24 [1/0] via 10.0.12.2`,
    troubleshooting: [
      {
        issue: "Ping fails with Request Timed Out on return path",
        fix: "Verify R3 and R2 both have return static routes pointing back to 192.168.1.0/24; Layer 3 routing is bidirectional.",
      },
      {
        issue: "Static route does not appear in 'show ip route'",
        fix: "Check that the exit interface toward the next-hop IP is 'up/up' with 'show ip interface brief'.",
      },
    ],
    exercises: [
      {
        question: "What is the default Administrative Distance (AD) of a Cisco IOS static route?",
        answer: "1 (when configured with a next-hop IP or exit interface).",
      },
      {
        question: "Why must R2 have routes for both remote LANs even though it sits in the middle?",
        answer: "R2 only knows its directly connected /30 transit links by default; it needs explicit routes to forward packets to R1's and R3's LANs.",
      },
    ],
  },

  // 2. STP
  "e1b00475-571f-4dad-8f6f-44a12c22f782": {
    category: "CCNA Switching",
    difficulty: "Intermediate",
    estimatedTime: "40 mins",
    introduction:
      "Spanning Tree Protocol (IEEE 802.1D / Rapid PVST+) prevents Layer 2 broadcast storms and MAC table instability in redundant switched topologies. In this lab, you observe root bridge election, port roles (Root, Designated, Alternate/Blocking), and manipulate bridge priority.",
    objectives: [
      "Identify the elected Root Bridge using Bridge ID (Priority + MAC address).",
      "Inspect Root Ports, Designated Ports, and Blocked (Alternate) Ports.",
      "Force a chosen distribution switch to become Root Bridge using priority.",
      "Enable PortFast on access ports connected to end hosts.",
    ],
    prerequisites: [
      "Layer 2 Ethernet switching and MAC address learning",
      "Basic understanding of switch-to-switch 802.1Q trunk links",
    ],
    tools: ["Cisco Packet Tracer 8.x+", "Included STP.pkt & STP Lab Configuration PDF"],
    topologyAscii: `[SW1 (Priority 24576 - Root)] ===Trunk=== [SW2 (Priority 32768)]
         \\                                      /
          \\============Trunk=== [SW3 (Blocking)] ===/`,
    configurationSteps: [
      "Inspect initial STP state across all three switches before making changes.",
      "Configure SW1 as the primary Root Bridge for VLAN 1 using 'spanning-tree vlan 1 root primary'.",
      "Verify which port transitions to BLK (Blocking) on the non-root switches.",
      "Configure 'spanning-tree portfast' on host-facing access interfaces.",
    ],
    cliOrCode: `SW1(config)# spanning-tree mode rapid-pvst
SW1(config)# spanning-tree vlan 1 root primary
SW1(config-if)# spanning-tree portfast`,
    verificationCommands: [
      "show spanning-tree",
      "show spanning-tree vlan 1",
      "show interfaces trunk",
    ],
    expectedOutput: `Root ID    Priority    24577
           This bridge is the root`,
    troubleshooting: [
      {
        issue: "Wrong switch remains Root Bridge after configuration",
        fix: "Ensure the target switch has a strictly lower bridge priority (in increments of 4096) than all other switches.",
      },
      {
        issue: "Host takes 30 seconds to receive DHCP IP on link up",
        fix: "Enable 'spanning-tree portfast' on access ports so they bypass Listening and Learning states.",
      },
    ],
    exercises: [
      {
        question: "If two switches have the same priority 32768, how is the Root Bridge selected?",
        answer: "The switch with the lowest base MAC address wins the Root Bridge election.",
      },
      {
        question: "Which STP port state forwards frames while still preventing loops?",
        answer: "Forwarding state (assigned to Root Ports and Designated Ports).",
      },
    ],
  },

  // 3. ROAS
  "9008784a-8ccc-4fe5-b4a8-afc0eb19a2ad": {
    category: "CCNA Routing",
    difficulty: "Intermediate",
    estimatedTime: "35 mins",
    introduction:
      "Router-on-a-Stick (ROAS) enables routing between multiple VLANs using a single physical router interface divided into 802.1Q subinterfaces. This lab walks through switch trunking, router subinterface encapsulation, and inter-VLAN ping verification.",
    objectives: [
      "Create VLANs and assign access ports on the Layer 2 switch.",
      "Configure an 802.1Q trunk between the switch and router.",
      "Create subinterfaces (e.g., G0/0.10, G0/0.20) with 'encapsulation dot1Q <vlan-id>'.",
      "Verify inter-VLAN connectivity across separate IP subnets.",
    ],
    prerequisites: [
      "VLAN creation and access port assignment",
      "802.1Q trunking concepts",
    ],
    tools: ["Cisco Packet Tracer 8.x+", "Included ROAS.pkt & ROAS_Lab_Guide.pdf"],
    topologyAscii: `[PC1 - VLAN 10: 192.168.10.10/24] -- [SW1] ==802.1Q Trunk== [R1 G0/0.10 & G0/0.20]
[PC2 - VLAN 20: 192.168.20.10/24] --/ `,
    configurationSteps: [
      "On SW1, create VLAN 10 and VLAN 20 and assign host access ports.",
      "Configure the uplink port to R1 as 'switchport mode trunk'.",
      "On R1, enable the physical interface G0/0 with 'no shutdown' (no IP on the main interface).",
      "Configure G0/0.10 and G0/0.20 with 'encapsulation dot1Q' and gateway IP addresses.",
    ],
    cliOrCode: `R1(config)# interface g0/0
R1(config-if)# no shutdown
R1(config)# interface g0/0.10
R1(config-subif)# encapsulation dot1Q 10
R1(config-subif)# ip address 192.168.10.1 255.255.255.0
R1(config)# interface g0/0.20
R1(config-subif)# encapsulation dot1Q 20
R1(config-subif)# ip address 192.168.20.1 255.255.255.0`,
    verificationCommands: [
      "show ip interface brief",
      "show interfaces trunk",
      "show ip route",
      "ping 192.168.20.10",
    ],
    expectedOutput: `GigabitEthernet0/0.10   192.168.10.1    YES manual up                    up
GigabitEthernet0/0.20   192.168.20.1    YES manual up                    up`,
    troubleshooting: [
      {
        issue: "Subinterfaces show 'administratively down'",
        fix: "Run 'no shutdown' on the parent physical interface (e.g., interface g0/0).",
      },
      {
        issue: "Hosts can ping their own gateway but not other VLANs",
        fix: "Verify the switch uplink is configured as an 802.1Q trunk and allows both VLAN 10 and VLAN 20.",
      },
    ],
    exercises: [
      {
        question: "Why is no IP address placed on the physical interface G0/0 in ROAS?",
        answer: "Each VLAN requires its own tagged subinterface with a unique subnet gateway; the physical port only carries tagged frames.",
      },
    ],
  },

  // 4. IVR
  "b4fde220-feaa-4745-8e0e-3c544ac47888": {
    category: "CCNA Routing",
    difficulty: "Intermediate",
    estimatedTime: "40 mins",
    introduction:
      "Inter-VLAN Routing (IVR) using a Layer 3 Multilayer Switch (SVIs) provides wire-speed routing in hardware without the single-link bottleneck of Router-on-a-Stick. In this lab, you enable IP routing on a Layer 3 switch and configure Switch Virtual Interfaces (SVIs).",
    objectives: [
      "Create VLANs and assign Layer 2 access ports.",
      "Enable Layer 3 forwarding globally using 'ip routing'.",
      "Configure SVI gateway interfaces ('interface vlan 10', 'interface vlan 20').",
      "Test high-speed inter-VLAN packet forwarding.",
    ],
    prerequisites: ["VLAN basics", "IPv4 subnetting"],
    tools: ["Cisco Packet Tracer 8.x+", "Included IVR.pkt & InterVLAN_Routing_Lab.pdf"],
    topologyAscii: `[PC1 - VLAN 10] --- [L3 Switch (SVI 10 & SVI 20, ip routing)] --- [PC2 - VLAN 20]`,
    configurationSteps: [
      "Create VLAN 10 and VLAN 20 on the Layer 3 switch.",
      "Assign host ports to their respective VLANs using 'switchport mode access'.",
      "Enable Layer 3 routing with 'ip routing'.",
      "Configure 'interface vlan 10' and 'interface vlan 20' with IP addresses and 'no shutdown'.",
    ],
    cliOrCode: `MLS(config)# ip routing
MLS(config)# interface vlan 10
MLS(config-if)# ip address 192.168.10.1 255.255.255.0
MLS(config-if)# no shutdown
MLS(config)# interface vlan 20
MLS(config-if)# ip address 192.168.20.1 255.255.255.0
MLS(config-if)# no shutdown`,
    verificationCommands: [
      "show ip route",
      "show ip interface brief",
      "show vlan brief",
    ],
    expectedOutput: `C    192.168.10.0/24 is directly connected, Vlan10
C    192.168.20.0/24 is directly connected, Vlan20`,
    troubleshooting: [
      {
        issue: "SVI shows 'up/down'",
        fix: "An SVI only comes up/up when the VLAN exists in the VLAN database AND at least one active access or trunk port carries that VLAN.",
      },
      {
        issue: "Routing between VLANs fails despite SVIs being up",
        fix: "Verify 'ip routing' is enabled in global configuration mode.",
      },
    ],
    exercises: [
      {
        question: "What is the main advantage of SVI-based IVR over Router-on-a-Stick?",
        answer: "SVIs route traffic internally in switch ASIC hardware at wire speed, avoiding the shared trunk link bottleneck.",
      },
    ],
  },

  // 5. ETHERCHANNEL
  "c8b141e3-e53f-407a-8402-20bbde2206fa": {
    category: "CCNA Switching",
    difficulty: "Intermediate",
    estimatedTime: "35 mins",
    introduction:
      "EtherChannel aggregates multiple physical Ethernet links into a single logical Port-Channel interface to increase bandwidth and provide link-level redundancy without STP blocking the parallel links. You will configure IEEE 802.3ad LACP active/passive negotiation.",
    objectives: [
      "Verify matching speed, duplex, and trunk parameters across member ports.",
      "Configure LACP EtherChannel using 'channel-group 1 mode active'.",
      "Configure the logical 'interface port-channel 1' as an 802.1Q trunk.",
      "Verify bundle status with 'show etherchannel summary'.",
    ],
    prerequisites: ["VLAN trunking", "Spanning Tree Protocol concepts"],
    tools: ["Cisco Packet Tracer 8.x+", "Included EtherChannel LAB1.pkt & PDF Guide"],
    topologyAscii: `[SW1] === (G0/1 & G0/2 -> Port-Channel 1 LACP) === [SW2]`,
    configurationSteps: [
      "Select the physical range of interfaces connecting SW1 and SW2.",
      "Assign both interfaces to 'channel-group 1 mode active' (LACP).",
      "Enter 'interface port-channel 1' and configure 'switchport mode trunk'.",
      "Verify all member ports show the '(P)' bundled in port-channel flag.",
    ],
    cliOrCode: `SW1(config)# interface range g0/1 - 2
SW1(config-if-range)# channel-group 1 mode active
SW1(config-if-range)# exit
SW1(config)# interface port-channel 1
SW1(config-if)# switchport mode trunk`,
    verificationCommands: [
      "show etherchannel summary",
      "show interfaces port-channel 1",
      "show lacp neighbor",
    ],
    expectedOutput: `1     Po1(SU)         LACP      Gig0/1(P)   Gig0/2(P)`,
    troubleshooting: [
      {
        issue: "Ports show '(I)' stand-alone or '(s)' suspended instead of '(P)'",
        fix: "Verify both sides use compatible modes (e.g., active-active or active-passive) and identical speed/duplex/native VLAN.",
      },
    ],
    exercises: [
      {
        question: "What happens if both switches are configured with LACP 'passive' mode?",
        answer: "Neither switch initiates LACP negotiation, so the EtherChannel bundle will not form.",
      },
    ],
  },

  // 6. VLANs
  "bfa7dc69-c97b-42a8-a05d-78c9cfe581b7": {
    category: "CCNA Switching",
    difficulty: "Beginner",
    estimatedTime: "25 mins",
    introduction:
      "Virtual Local Area Networks (VLANs) logically segment a single physical switch into isolated broadcast domains for departments such as Sales, Engineering, and Management. This lab covers creating named VLANs and assigning switch access ports.",
    objectives: [
      "Create custom VLANs with descriptive names in the VLAN database.",
      "Assign host ports to specific VLANs using 'switchport access vlan'.",
      "Verify broadcast isolation between devices in different VLANs.",
    ],
    prerequisites: ["Basic Cisco IOS CLI navigation (enable, configure terminal)"],
    tools: ["Cisco Packet Tracer 8.x+", "Included VLAN LAB 1.pkt"],
    topologyAscii: `[PC-Sales (VLAN 10)] --- [Switch] --- [PC-Eng (VLAN 20)]`,
    configurationSteps: [
      "Create VLAN 10 (Sales) and VLAN 20 (Engineering).",
      "Assign Fa0/1 to VLAN 10 and Fa0/2 to VLAN 20.",
      "Confirm PCs in the same VLAN can ping while different VLANs remain isolated.",
    ],
    cliOrCode: `SW1(config)# vlan 10
SW1(config-vlan)# name Sales
SW1(config)# interface fa0/1
SW1(config-if)# switchport mode access
SW1(config-if)# switchport access vlan 10`,
    verificationCommands: ["show vlan brief", "show interfaces switchport"],
    expectedOutput: `10   Sales                            active    Fa0/1`,
    troubleshooting: [
      {
        issue: "Host cannot communicate with another host in the same VLAN",
        fix: "Verify both ports are in the same VLAN with 'show vlan brief' and both hosts share the same IP subnet.",
      },
    ],
    exercises: [
      {
        question: "By default, which VLAN do all Cisco switch ports belong to out of the box?",
        answer: "VLAN 1 (the default VLAN).",
      },
    ],
  },

  // 7. VTP
  "ecf17030-de80-4bf7-8c53-0acdefa9271e": {
    category: "CCNA Switching",
    difficulty: "Intermediate",
    estimatedTime: "30 mins",
    introduction:
      "VLAN Trunking Protocol (VTP) synchronizes VLAN database additions, deletions, and renames from a central VTP Server to VTP Clients over 802.1Q trunks. This lab demonstrates VTP domain configuration, Server/Client roles, and revision number behavior.",
    objectives: [
      "Configure a shared VTP domain name and password across switches.",
      "Set one switch as VTP Server and downstream switches as VTP Clients.",
      "Verify automatic VLAN propagation over 802.1Q trunk links.",
    ],
    prerequisites: ["VLAN creation", "802.1Q trunking"],
    tools: ["Cisco Packet Tracer 8.x+", "Included VTP LAB 1.pkt"],
    topologyAscii: `[SW1 (VTP Server)] ===802.1Q Trunk=== [SW2 (VTP Client)] ===802.1Q Trunk=== [SW3 (VTP Client)]`,
    configurationSteps: [
      "Ensure inter-switch links are configured as 802.1Q trunks.",
      "Configure VTP domain 'NETCAD' and mode 'server' on SW1.",
      "Configure VTP domain 'NETCAD' and mode 'client' on SW2 and SW3.",
      "Create new VLANs on SW1 and verify they propagate to SW2 and SW3.",
    ],
    cliOrCode: `SW1(config)# vtp domain NETCAD
SW1(config)# vtp mode server
SW2(config)# vtp domain NETCAD
SW2(config)# vtp mode client`,
    verificationCommands: ["show vtp status", "show vlan brief", "show interfaces trunk"],
    expectedOutput: `VTP Operating Mode                : Server
VTP Domain Name                   : NETCAD`,
    troubleshooting: [
      {
        issue: "VLANs created on VTP Server do not appear on VTP Client",
        fix: "Verify the VTP domain name matches exactly (case-sensitive) and the link between switches is an active trunk.",
      },
    ],
    exercises: [
      {
        question: "Why can connecting a switch with a higher VTP configuration revision number be dangerous?",
        answer: "If it shares the same VTP domain, its VLAN database can overwrite the existing network's VLANs.",
      },
    ],
  },

  // 8. Official Cisco Free Labs
  "1016808f-8256-4061-801c-281f8721735b": {
    category: "Cisco Platform",
    difficulty: "Beginner",
    estimatedTime: "20 mins",
    introduction:
      "This setup guide explains how to access official free Cisco Modeling Labs (CML Free Tier), Cisco Packet Tracer, and Cisco DevNet Sandboxes so students can practice real IOS XE and networking topologies legally at zero cost.",
    objectives: [
      "Register for a free Cisco Networking Academy account for Packet Tracer.",
      "Navigate Cisco DevNet Sandbox reservations for IOS XE and automation labs.",
      "Understand hardware requirements for local Packet Tracer vs cloud CML.",
    ],
    prerequisites: ["Free Cisco.com / NetAcad account"],
    tools: ["Included Cisco Free Labs Setup PDF", "Web browser & Cisco Packet Tracer"],
    topologyAscii: `[Student PC] ---> [Cisco NetAcad / Packet Tracer] or [Cisco DevNet Cloud Sandbox]`,
    configurationSteps: [
      "Download the included setup PDF guide below.",
      "Create a free Cisco Networking Academy account to download Packet Tracer.",
      "Follow the DevNet Sandbox steps to reserve virtual IOS XE routers when needed.",
    ],
    cliOrCode: `# Verify local Packet Tracer installation or connect to DevNet Sandbox via SSH:
ssh developer@sandbox-iosxe-latest-1.cisco.com`,
    verificationCommands: ["show version", "show ip interface brief"],
    expectedOutput: `Cisco IOS XE Software ...`,
    troubleshooting: [
      {
        issue: "Unable to log into Packet Tracer on launch",
        fix: "Use the 'Skills for All' / Cisco NetAcad login option matching your registration email.",
      },
    ],
    exercises: [
      {
        question: "When should you choose Cisco Packet Tracer vs Cisco DevNet Sandbox?",
        answer: "Use Packet Tracer for offline CCNA switching/routing practice, and DevNet Sandbox when you need real IOS XE RESTCONF/NETCONF APIs.",
      },
    ],
  },

  // 9. Formula 1 Telemetry
  "6911d670-a119-457a-86f7-9cff1071a241": {
    category: "Data Science & Telemetry",
    difficulty: "Beginner",
    estimatedTime: "30 mins",
    introduction:
      "An introductory Python Jupyter Notebook lab exploring how Formula 1 race sessions and car telemetry datasets are loaded, inspected, and prepared for engineering analysis.",
    objectives: [
      "Set up a Python Jupyter environment and import telemetry libraries.",
      "Load an F1 race session and inspect driver lap time DataFrames.",
      "Extract throttle, brake, RPM, and speed channels from a fastest lap.",
    ],
    prerequisites: ["Basic Python syntax (lists, functions, pandas DataFrames)"],
    tools: ["Python 3.10+", "Jupyter Notebook / VS Code", "Included telemetry.ipynb"],
    topologyAscii: `[Session Data API] ---> [Pandas DataFrame] ---> [Telemetry Channel Extraction]`,
    configurationSteps: [
      "Download telemetry.ipynb and open it in Jupyter Notebook or VS Code.",
      "Install required dependencies (fastf1, pandas, matplotlib).",
      "Run the cells sequentially to load a race session and inspect telemetry columns.",
    ],
    cliOrCode: `pip install fastf1 pandas matplotlib
# Inside notebook:
session = fastf1.get_session(2024, 'Monza', 'Q')
session.load()`,
    verificationCommands: ["laps.head()", "telemetry.columns"],
    expectedOutput: `Index(['Date', 'SessionTime', 'Speed', 'RPM', 'nGear', 'Throttle', 'Brake'], dtype='object')`,
    troubleshooting: [
      {
        issue: "ModuleNotFoundError: No module named 'fastf1'",
        fix: "Run 'pip install fastf1' in the exact Python virtual environment selected by your Jupyter kernel.",
      },
    ],
    exercises: [
      {
        question: "Which column represents the distance along the track for comparing two drivers?",
        answer: "The 'Distance' column added via add_distance() aligns telemetry by track position rather than elapsed time.",
      },
    ],
  },

  // 10. Telemetry Speed Traces
  "23975415-23da-428b-9a30-d5f12487918a": {
    category: "Data Science & Telemetry",
    difficulty: "Intermediate",
    estimatedTime: "35 mins",
    introduction:
      "In Episode 3 of the Telemetry series, you plot head-to-head speed traces between two drivers over track distance to pinpoint braking zones, corner apex speeds, and straight-line acceleration differences.",
    objectives: [
      "Select each driver's fastest qualifying lap.",
      "Normalize telemetry by track distance using add_distance().",
      "Render a multi-driver speed trace comparison chart with Matplotlib.",
    ],
    prerequisites: ["Completed Formula 1 Telemetry intro notebook"],
    tools: ["Python 3.10+", "Jupyter Notebook", "Included Ep3 Visualizing Telemetry .ipynb"],
    topologyAscii: `[Driver A Fastest Lap] + [Driver B Fastest Lap] ---> [Distance Alignment] ---> [Speed Trace Plot]`,
    configurationSteps: [
      "Open the Episode 3 Jupyter Notebook.",
      "Load qualifying session telemetry and filter for two target drivers.",
      "Plot Speed (km/h) against Distance (m) and annotate corner sectors.",
    ],
    cliOrCode: `tel_a = lap_a.get_car_data().add_distance()
tel_b = lap_b.get_car_data().add_distance()
plt.plot(tel_a['Distance'], tel_a['Speed'], label='Driver A')`,
    verificationCommands: ["plt.show()"],
    expectedOutput: `Rendered comparative speed-vs-distance line chart across the full lap.`,
    troubleshooting: [
      {
        issue: "Chart lines look shifted horizontally between drivers",
        fix: "Always plot against 'Distance' from add_distance() rather than 'Time', as faster cars reach corners earlier in time.",
      },
    ],
    exercises: [
      {
        question: "How can you spot an earlier braking point on a speed trace?",
        answer: "The speed curve begins dropping sharply at a lower Distance value compared to the rival driver.",
      },
    ],
  },

  // 11. Tire Degradation & Strategy
  "9f8baa15-5832-4648-b570-338940137eab": {
    category: "Data Science & Telemetry",
    difficulty: "Intermediate",
    estimatedTime: "35 mins",
    introduction:
      "Episode 4 analyzes lap-by-lap pace decay across Soft, Medium, and Hard tire compounds, filtering out pit-stop and safety-car outliers to model real stint degradation.",
    objectives: [
      "Filter accurate green-flag race laps using 'pick_accurate()'.",
      "Group lap times by tire compound and stint number.",
      "Visualize lap-time degradation slopes to evaluate undercut windows.",
    ],
    prerequisites: ["Pandas filtering & Matplotlib plotting"],
    tools: ["Python 3.10+", "Jupyter Notebook", "Included Ep4 Tire Degradation .ipynb"],
    topologyAscii: `[Race Laps] ---> [Filter Outliers / Pit Laps] ---> [Group by Compound] ---> [Degradation Slope]`,
    configurationSteps: [
      "Load a Grand Prix race session in the Episode 4 notebook.",
      "Exclude in-laps, out-laps, and yellow-flag outliers.",
      "Plot lap time vs. tire life for Soft, Medium, and Hard stints.",
    ],
    cliOrCode: `clean_laps = session.laps.pick_quicklaps()
stint_data = clean_laps[['Driver', 'LapNumber', 'Compound', 'TyreLife', 'LapTime']]`,
    verificationCommands: ["stint_data.groupby('Compound')['LapTime'].mean()"],
    expectedOutput: `Per-compound average pace and degradation trend.`,
    troubleshooting: [
      {
        issue: "Pit-stop laps distort the Y-axis scale",
        fix: "Apply 'pick_quicklaps()' (107% threshold) before plotting lap times.",
      },
    ],
    exercises: [
      {
        question: "Why do lap times naturally improve slightly near the end of a race even on older tires?",
        answer: "Fuel burn reduces car weight every lap (~0.03s/lap gain), partially offsetting tire wear.",
      },
    ],
  },

  // 12. F1 Live API
  "7f45c5de-271e-4c6d-894f-b6200ee49349": {
    category: "Data Science & Telemetry",
    difficulty: "Intermediate",
    estimatedTime: "35 mins",
    introduction:
      "Episode 5 demonstrates querying live REST/JSON motorsport timing endpoints using Python 'requests', parsing nested JSON responses, and handling API rate limits cleanly.",
    objectives: [
      "Fetch live/historical JSON race data using Python requests.",
      "Parse nested JSON payloads into clean Pandas tables.",
      "Implement basic error handling and timeout guards on HTTP calls.",
    ],
    prerequisites: ["Basic Python dictionaries and JSON structure"],
    tools: ["Python 3.10+", "requests & pandas", "Included Ep5 Live API .ipynb"],
    topologyAscii: `[Public Timing REST API] --HTTPS/JSON--> [Python requests] ---> [Structured DataFrame]`,
    configurationSteps: [
      "Open the Episode 5 notebook.",
      "Send a GET request with a timeout and inspect HTTP status 200.",
      "Normalize the JSON response into a DataFrame.",
    ],
    cliOrCode: `import requests, pandas as pd
resp = requests.get(api_url, timeout=10)
resp.raise_for_status()
df = pd.json_normalize(resp.json())`,
    verificationCommands: ["print(resp.status_code)", "df.head()"],
    expectedOutput: `200`,
    troubleshooting: [
      {
        issue: "HTTP 429 Too Many Requests",
        fix: "Cache responses locally or add a short sleep delay between repeated API polls.",
      },
    ],
    exercises: [
      {
        question: "Why should you always pass a 'timeout' parameter to requests.get()?",
        answer: "Without a timeout, a stalled remote server can hang your Python script indefinitely.",
      },
    ],
  },

  // 13. BUILD YOUR OWN F1 TELEMETRY DASHBOARD!
  "354ac0e1-d0c4-4ab6-8c7f-71b4de0ac711": {
    category: "Data Science & Telemetry",
    difficulty: "Intermediate",
    estimatedTime: "45 mins",
    introduction:
      "In this capstone notebook lab, you combine session loading, speed traces, and interactive UI controls to build a reusable telemetry comparison dashboard in Python.",
    objectives: [
      "Combine multiple telemetry channels (Speed, Throttle, Brake, Gear) in a unified layout.",
      "Create interactive driver and grand prix selectors.",
      "Export clean comparative figures for engineering review.",
    ],
    prerequisites: ["Completed Episodes 1–4 or equivalent Matplotlib knowledge"],
    tools: ["Python 3.10+", "Jupyter Notebook", "Included ui_dashbord.ipynb"],
    topologyAscii: `[User Selection (GP, Driver A, Driver B)] ---> [Telemetry Loader] ---> [Multi-Panel Dashboard]`,
    configurationSteps: [
      "Download and launch ui_dashbord.ipynb.",
      "Select your target Grand Prix and two drivers in the configuration cell.",
      "Run all cells to render the multi-panel telemetry dashboard.",
    ],
    cliOrCode: `fig, axes = plt.subplots(3, 1, figsize=(12, 9), sharex=True)
# Panel 1: Speed | Panel 2: Throttle | Panel 3: Brake`,
    verificationCommands: ["fig.savefig('telemetry_dashboard.png', dpi=150)"],
    expectedOutput: `3-panel synchronized telemetry dashboard figure.`,
    troubleshooting: [
      {
        issue: "Subplots overlap or labels clip on export",
        fix: "Call 'plt.tight_layout()' before 'fig.savefig()'.",
      },
    ],
    exercises: [
      {
        question: "Why use 'sharex=True' when stacking Speed, Throttle, and Brake panels?",
        answer: "Sharing the X-axis (Distance) ensures braking and throttle inputs align vertically with the exact corner speed.",
      },
    ],
  },
};
