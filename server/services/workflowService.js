export const canTransition = ({
  currentStatus,
  nextStatus,
  isAdmin,
  isAssigned
}) => {

  if (!isAdmin && !isAssigned) {
    return false;
  }

  const transitions = {

    assigned: ["in_progress"],

    in_progress: ["resolved"],

    resolved: isAdmin ? ["closed"] : [],

    open: [],

    closed: []
  };

  return (
    transitions[currentStatus] || []
  ).includes(nextStatus);
};