#!/usr/bin/env bash
# One-time setup for the Ubuntu VM that hosts api-reflective-learning.
#
# Run on the VM as the default `ubuntu` user: `bash setup-vm.sh`
# Installs Docker, opens ports 80/443 in the VM's own firewall (Oracle images block
# them by default) and creates the deploy directory.
set -euo pipefail

if ! command -v docker >/dev/null; then
  curl -fsSL https://get.docker.com | sudo sh
fi
sudo usermod -aG docker "$USER"

# Oracle Ubuntu images ship iptables rules that reject everything but SSH.
for port in 80 443; do
  if ! sudo iptables -C INPUT -p tcp --dport "$port" -j ACCEPT 2>/dev/null; then
    sudo iptables -I INPUT 5 -p tcp --dport "$port" -j ACCEPT
  fi
done
sudo apt-get install -y iptables-persistent >/dev/null
sudo netfilter-persistent save

mkdir -p "$HOME/reflective-api"
echo "VM ready. Docker: $(docker --version)"
