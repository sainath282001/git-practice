"use strict";

(function ($) {
  const STORAGE_KEY = "event-detail-demo-state";
  const seedState = {
    eventId: "startup-sprint-showcase-2026",
    liked: false,
    likeCount: 128,
    joined: false,
    attendeeCount: 59,
    capacity: 60,
  };

  function loadState() {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seedState));
      return { ...seedState };
    }

    try {
      const parsed = JSON.parse(saved);
      return { ...seedState, ...parsed };
    } catch (error) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seedState));
      return { ...seedState };
    }
  }

  function saveState(state) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  function mockAjax(handler) {
    const deferred = $.Deferred();

    window.setTimeout(() => {
      try {
        deferred.resolve(handler());
      } catch (error) {
        deferred.reject(error);
      }
    }, 450);

    return deferred.promise();
  }

  function createApi(stateRef) {
    return {
      toggleLike() {
        return mockAjax(() => {
          stateRef.liked = !stateRef.liked;
          stateRef.likeCount += stateRef.liked ? 1 : -1;
          stateRef.likeCount = Math.max(0, stateRef.likeCount);
          saveState(stateRef);
          return {
            liked: stateRef.liked,
            likeCount: stateRef.likeCount,
          };
        });
      },

      toggleJoin() {
        return mockAjax(() => {
          const isSoldOut = stateRef.attendeeCount >= stateRef.capacity;

          if (!stateRef.joined && isSoldOut) {
            throw new Error("This event is sold out.");
          }

          if (stateRef.joined) {
            stateRef.joined = false;
            stateRef.attendeeCount -= 1;
          } else {
            stateRef.joined = true;
            stateRef.attendeeCount += 1;
          }

          stateRef.attendeeCount = Math.min(
            stateRef.capacity,
            Math.max(0, stateRef.attendeeCount)
          );

          saveState(stateRef);
          return {
            joined: stateRef.joined,
            attendeeCount: stateRef.attendeeCount,
            capacity: stateRef.capacity,
          };
        });
      },
    };
  }

  function updateLikeUI(state) {
    const liked = state.liked;
    $("#like-button")
      .attr("aria-pressed", liked)
      .toggleClass("is-liked", liked)
      .find(".heart-icon")
      .text(liked ? "\u2665" : "\u2661");

    $("#like-button-text").text(liked ? "Liked" : "Like event");
    $("#like-count").text(state.likeCount);
  }

  function updateJoinUI(state) {
    const remaining = state.capacity - state.attendeeCount;
    const soldOut = remaining <= 0;
    const guestBlocked = soldOut && !state.joined;

    $("#attendee-count").text(state.attendeeCount);
    $("#capacity-limit").text(state.capacity);

    $("#sold-out-badge").toggleClass("is-hidden", !soldOut);

    if (soldOut) {
      $("#availability-label").text(
        state.joined
          ? "You already have a seat. The event is full for new attendees."
          : "Capacity reached. New attendees cannot join right now."
      );
    } else if (remaining === 1) {
      $("#availability-label").text("Only 1 spot left - reserve it quickly.");
    } else {
      $("#availability-label").text(`${remaining} spots remaining.`);
    }

    $("#join-button")
      .prop("disabled", guestBlocked)
      .toggleClass("is-disabled", guestBlocked)
      .text(state.joined ? "Leave Event" : guestBlocked ? "Event Full" : "Join Event");
  }

  function setLiveStatus(message) {
    $("#live-status").text(message);
  }

  function setJoinDefaultMessage(state) {
    const remaining = state.capacity - state.attendeeCount;
    const message = state.joined
      ? "You are on the attendee list. If your plans change, you can leave and free a seat."
      : remaining <= 0
        ? "This event is sold out. Watch for cancellations or refreshed capacity."
        : "Secure your seat and complete the transfer using the PayID instructions below.";

    setFeedback("#join-feedback", message, "is-neutral");
  }

  function setFeedback(target, message, tone) {
    const feedback = $(target);
    feedback
      .text(message)
      .removeClass("is-success is-error is-neutral")
      .addClass(tone || "is-neutral");
  }

  function showToast(message) {
    const toast = $("#toast");
    toast.text(message).addClass("is-visible");
    window.clearTimeout(showToast.timeoutId);
    showToast.timeoutId = window.setTimeout(() => {
      toast.removeClass("is-visible");
    }, 2400);
  }

  $(function () {
    if (!$("#event-detail-page").length) {
      return;
    }

    const state = loadState();
    const api = createApi(state);

    updateLikeUI(state);
    updateJoinUI(state);
    setJoinDefaultMessage(state);
    setLiveStatus("The event page is ready for interactions.");

    $("#like-button").on("click", function () {
      const button = $(this);
      button.prop("disabled", true).addClass("is-loading");
      setFeedback("#like-feedback", "Updating likes...", "is-neutral");

      api
        .toggleLike()
        .done((response) => {
          state.liked = response.liked;
          state.likeCount = response.likeCount;
          updateLikeUI(state);
          setFeedback(
            "#like-feedback",
            response.liked ? "Added to your favourites." : "Removed from your favourites.",
            "is-success"
          );
          setLiveStatus(
            response.liked
              ? "A new like was recorded and the heart icon updated immediately."
              : "Your like was removed and the count refreshed instantly."
          );
          showToast(response.liked ? "Event saved to favourites." : "Like removed.");
        })
        .fail((error) => {
          setFeedback(
            "#like-feedback",
            error.message || "We could not update your like right now.",
            "is-error"
          );
          setLiveStatus("The like request failed. Please try again.");
        })
        .always(() => {
          button.prop("disabled", false).removeClass("is-loading");
        });
    });

    $("#join-button").on("click", function () {
      const button = $(this);
      button.prop("disabled", true).addClass("is-loading");
      setFeedback("#join-feedback", "Saving your RSVP...", "is-neutral");

      api
        .toggleJoin()
        .done((response) => {
          state.joined = response.joined;
          state.attendeeCount = response.attendeeCount;
          updateJoinUI(state);
          setFeedback(
            "#join-feedback",
            response.joined
              ? "You joined successfully. Please complete payment using the PayID details."
              : "You have left the event and your spot is now available.",
            "is-success"
          );
          setLiveStatus(
            response.joined
              ? "The attendee count increased and availability was refreshed in real time."
              : "The attendee count dropped and the seat became available again."
          );
          showToast(response.joined ? "Seat reserved. Complete payment next." : "You left the event.");
        })
        .fail((error) => {
          updateJoinUI(state);
          setFeedback(
            "#join-feedback",
            error.message || "We could not update your RSVP right now.",
            "is-error"
          );
          setLiveStatus("The RSVP request failed because capacity changed or the request could not be saved.");
          showToast("Capacity update failed.");
        })
        .always(() => {
          updateJoinUI(state);
          button.removeClass("is-loading");
        });
    });
  });
})(window.jQuery);
