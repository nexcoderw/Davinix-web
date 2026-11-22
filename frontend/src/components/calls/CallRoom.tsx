"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { MediaArtwork } from "@/components/catalog/MediaArtwork";
import { jsonBody, platformRequest } from "@/lib/platform/client";
import type { DirectCall, DirectCallSignal } from "@/lib/platform/types";

const finishedStatuses = new Set(["ended", "rejected", "missed"]);

export function CallRoom({ callId }: { callId: string }) {
  const [call, setCall] = useState<DirectCall | null>(null);
  const [message, setMessage] = useState("Preparing your call…");
  const [muted, setMuted] = useState(false);
  const [cameraOff, setCameraOff] = useState(false);
  const localVideo = useRef<HTMLVideoElement>(null);
  const remoteVideo = useRef<HTMLVideoElement>(null);
  const remoteAudio = useRef<HTMLAudioElement>(null);
  const localStream = useRef<MediaStream | null>(null);
  const remoteStream = useRef(new MediaStream());
  const peer = useRef<RTCPeerConnection | null>(null);
  const handledSignals = useRef(new Set<string>());
  const queuedIce = useRef<RTCIceCandidateInit[]>([]);
  const started = useRef(false);

  const sendSignal = useCallback(
    (kind: DirectCallSignal["kind"], payload: Record<string, unknown>) =>
      platformRequest(`me/calls/${callId}/signals`, {
        method: "POST",
        ...jsonBody({ kind, payload }),
      }),
    [callId],
  );

  useEffect(() => {
    let active = true;
    async function refresh() {
      try {
        const value = await platformRequest<DirectCall>(`me/calls/${callId}`);
        if (!active) return;
        setCall(value);
        if (finishedStatuses.has(value.status))
          setMessage(
            value.status === "rejected"
              ? "The call was declined."
              : value.status === "missed"
                ? "The call was missed."
                : "The call has ended.",
          );
        else if (value.status === "ringing") setMessage("Calling…");
      } catch {
        if (active) setMessage("This call is unavailable.");
      }
    }
    void refresh();
    const timer = window.setInterval(() => void refresh(), 2_000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [callId]);

  useEffect(() => {
    if (!call || started.current || finishedStatuses.has(call.status)) return;
    if (!navigator.mediaDevices?.getUserMedia) {
      setMessage("Voice and video calls are not supported in this browser.");
      return;
    }
    started.current = true;
    let cancelled = false;

    async function connect() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: true,
          video: call?.mode === "video",
        });
        if (cancelled) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }
        localStream.current = stream;
        if (localVideo.current) localVideo.current.srcObject = stream;

        const connection = new RTCPeerConnection({
          iceServers: call?.ice_servers ?? [],
        });
        peer.current = connection;
        stream
          .getTracks()
          .forEach((track) => connection.addTrack(track, stream));
        connection.ontrack = (event) => {
          event.streams[0]?.getTracks().forEach((track) => {
            if (
              !remoteStream.current
                .getTracks()
                .some((item) => item.id === track.id)
            )
              remoteStream.current.addTrack(track);
          });
          if (remoteVideo.current)
            remoteVideo.current.srcObject = remoteStream.current;
          if (remoteAudio.current)
            remoteAudio.current.srcObject = remoteStream.current;
          setMessage("Connected");
        };
        connection.onicecandidate = (event) => {
          if (event.candidate)
            void sendSignal(
              "ice",
              event.candidate.toJSON() as Record<string, unknown>,
            );
        };
        connection.onconnectionstatechange = () => {
          if (connection.connectionState === "connected")
            setMessage("Connected");
          if (["failed", "disconnected"].includes(connection.connectionState))
            setMessage("Connection lost. Try ending and calling again.");
        };

        if (call?.is_caller) {
          const offer = await connection.createOffer();
          await connection.setLocalDescription(offer);
          await sendSignal("offer", {
            type: offer.type,
            sdp: offer.sdp ?? "",
          });
        } else {
          setMessage("Connecting…");
        }
      } catch (error) {
        setMessage(
          error instanceof DOMException && error.name === "NotAllowedError"
            ? "Camera or microphone permission was denied. Allow access and reload."
            : "Your camera or microphone could not be started.",
        );
      }
    }
    void connect();
    return () => {
      cancelled = true;
    };
  }, [call, sendSignal]);

  useEffect(() => {
    if (!call || finishedStatuses.has(call.status)) return;
    const currentCall = call;
    let active = true;
    async function receiveSignals() {
      try {
        const signals = await platformRequest<DirectCallSignal[]>(
          `me/calls/${callId}/signals`,
        );
        for (const signal of signals) {
          if (!active || handledSignals.current.has(signal.id)) continue;
          handledSignals.current.add(signal.id);
          const connection = peer.current;
          if (!connection) continue;
          if (signal.kind === "offer" && !currentCall.is_caller) {
            await connection.setRemoteDescription(
              signal.payload as unknown as RTCSessionDescriptionInit,
            );
            const answer = await connection.createAnswer();
            await connection.setLocalDescription(answer);
            await sendSignal("answer", {
              type: answer.type,
              sdp: answer.sdp ?? "",
            });
          } else if (signal.kind === "answer" && currentCall.is_caller) {
            await connection.setRemoteDescription(
              signal.payload as unknown as RTCSessionDescriptionInit,
            );
          } else if (signal.kind === "ice") {
            if (connection.remoteDescription)
              await connection.addIceCandidate(
                signal.payload as RTCIceCandidateInit,
              );
            else queuedIce.current.push(signal.payload as RTCIceCandidateInit);
          }
          if (connection.remoteDescription && queuedIce.current.length) {
            const candidates = queuedIce.current.splice(0);
            for (const candidate of candidates)
              await connection.addIceCandidate(candidate);
          }
        }
      } catch {
        // Call status polling presents terminal errors; signaling retries here.
      }
    }
    void receiveSignals();
    const timer = window.setInterval(() => void receiveSignals(), 1_000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [call, callId, sendSignal]);

  useEffect(
    () => () => {
      localStream.current?.getTracks().forEach((track) => track.stop());
      peer.current?.close();
    },
    [],
  );

  function toggleMute() {
    const next = !muted;
    localStream.current?.getAudioTracks().forEach((track) => {
      track.enabled = !next;
    });
    setMuted(next);
  }

  function toggleCamera() {
    const next = !cameraOff;
    localStream.current?.getVideoTracks().forEach((track) => {
      track.enabled = !next;
    });
    setCameraOff(next);
  }

  async function endCall() {
    let resultMessage = "The call has ended.";
    try {
      const value = await platformRequest<DirectCall>(
        `me/calls/${callId}/end`,
        {
          method: "POST",
          ...jsonBody({}),
        },
      );
      setCall(value);
    } catch {
      resultMessage =
        "The call could not be ended on the server. You have disconnected.";
    } finally {
      localStream.current?.getTracks().forEach((track) => track.stop());
      peer.current?.close();
      setMessage(resultMessage);
    }
  }

  const finished = call ? finishedStatuses.has(call.status) : false;

  return (
    <main className="call-room">
      <header className="call-room__header">
        <Link href="/community">← Community</Link>
        <div>
          <strong>
            {call?.other_member.display_name ||
              call?.other_member.username ||
              "DANIVIX call"}
          </strong>
          <span aria-live="polite">{message}</span>
        </div>
        <span>{call?.mode === "video" ? "Video call" : "Voice call"}</span>
      </header>

      <section
        className={`call-room__stage call-room__stage--${call?.mode ?? "voice"}`}
      >
        {call?.mode === "video" ? (
          <>
            <video ref={remoteVideo} autoPlay playsInline />
            <video
              className="call-room__local-video"
              ref={localVideo}
              autoPlay
              muted
              playsInline
            />
          </>
        ) : (
          <div className="call-room__voice-person">
            <MediaArtwork
              className="call-room__avatar"
              src={call?.other_member.avatar_url ?? ""}
              alt={call?.other_member.display_name ?? "Call participant"}
            />
            <h1>
              {call?.other_member.display_name || call?.other_member.username}
            </h1>
            <audio ref={remoteAudio} autoPlay />
          </div>
        )}
        {finished ? (
          <div className="call-room__finished">
            <p>{message}</p>
            <Link href="/community">Return to Community</Link>
          </div>
        ) : null}
      </section>

      {!finished ? (
        <div className="call-room__controls" aria-label="Call controls">
          <button type="button" onClick={toggleMute}>
            {muted ? "Unmute" : "Mute"}
          </button>
          {call?.mode === "video" ? (
            <button type="button" onClick={toggleCamera}>
              {cameraOff ? "Camera on" : "Camera off"}
            </button>
          ) : null}
          <button
            className="call-room__end"
            type="button"
            onClick={() => void endCall()}
          >
            End call
          </button>
        </div>
      ) : null}
    </main>
  );
}
