import { fenInCheck } from "./check";
import ChessBoard from "./components/ChessBoard.vue";
import PromotionPicker from "./components/PromotionPicker.vue";
import { buildBoardConfig } from "./config";
import { turnFromFen } from "./fen";
import {
	isPromotionMove,
	normalizeCastlingMove,
	promotionLetter,
	toChessgroundDests,
	toLastMove,
} from "./moves";
import { arrowShapes, HINT_BRUSHES } from "./shapes";
import { useChessground } from "./useChessground";

export {
	arrowShapes,
	buildBoardConfig,
	ChessBoard,
	fenInCheck,
	HINT_BRUSHES,
	isPromotionMove,
	normalizeCastlingMove,
	PromotionPicker,
	promotionLetter,
	toChessgroundDests,
	toLastMove,
	turnFromFen,
	useChessground,
};
export type {
	ArrowHint,
	BoardConfigOptions,
	BoardMove,
	ChessBoardProps,
	LastMove,
	PremoveOptions,
	PromotionLetter,
	PromotionMode,
	PromotionPickerProps,
	PromotionRole,
	SquareMove,
} from "./types";
