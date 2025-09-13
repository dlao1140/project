import GetBoardResponseDto from './get-board.response.dto';
import PostBoardResponseDto from './post-board.response.dto';
import PatchBoardResponseDto from './patch-board.response.dto';
import DeleteBoardResponseDto from './delete-board.response.dto';
import PostCommentResponseDto from './post-comment.response.dto';
import PutFavoriteResponseDto from './put-favorite.response.dto';
import DeleteCommentResponseDto from './delete-comment.response.dto';
import GetCommentListResponseDto from './get-comment-list.response.dto';
// !FIX: 파일 이름에 오타가 있는 것으로 추정되어 경로를 원래대로 되돌립니다.
import GetFavoriteListResponseDto from './get-favorite-list.reponse.dto';
import GetTop3BoardListResponseDto from './get-top-3-board-list.response.dto';
import GetUserBoardListResponseDto from './get-user-board-list.response.dto';
import IncreaseViewCountResponseDto from './increase-view-count.response.dto';
// !FIX: 파일 이름에 오타가 있는 것으로 추정되어 경로를 원래대로 되돌립니다.
import GetLatestBoardListResponseDto from './get-latest-board-list-response.dto';
// !FIX: 파일 이름에 오타가 있는 것으로 추정되어 경로를 원래대로 되돌립니다.
import GetSearchBoardListResponseDto from './get-search-board-list.responst.dto';
// 'get-board-list-by-place.response.dto.ts' 파일이 없어서 오류가 발생합니다.
// 우선 이 라인을 주석 처리하여 다른 오류부터 해결합니다.
// import GetBoardListByPlaceResponseDto from './get-board-list-by-place.response.dto';


export type {
    GetBoardResponseDto,
    PostBoardResponseDto,
    PatchBoardResponseDto,
    DeleteBoardResponseDto,
    PostCommentResponseDto,
    PutFavoriteResponseDto,
    DeleteCommentResponseDto,
    GetCommentListResponseDto,
    GetFavoriteListResponseDto,
    GetTop3BoardListResponseDto,
    GetUserBoardListResponseDto,
    IncreaseViewCountResponseDto,
    GetLatestBoardListResponseDto,
    GetSearchBoardListResponseDto,
    // 이 타입도 같이 주석 처리합니다.
    // GetBoardListByPlaceResponseDto
}
