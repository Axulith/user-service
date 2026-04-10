#!/bin/sh

set -eu

if [ ! -f ../contracts/users/v1/users.proto ]; then
  exit 0
fi

mkdir -p ./contracts/users/v1 ./src/contracts/events/v1

cp ../contracts/users/v1/users.proto ./contracts/users/v1/users.proto

if [ -f ../contracts/events/v1/platform-event-envelope.ts ]; then
  cp ../contracts/events/v1/platform-event-envelope.ts ./src/contracts/events/v1/platform-event-envelope.ts
fi
